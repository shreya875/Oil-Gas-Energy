// server.js
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
require("dotenv").config();

const app = express();
const PORT = 5000;

// Enable CORS for frontend requests
// Supports multiple allowed origins via FRONTEND_ORIGINS env (comma-separated)
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow non-browser requests (no Origin header)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
// Handle preflight universally (Express 5 compatible)
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// MongoDB connection
const mongoUri = "mongodb://localhost:27017";
const mongoClient = new MongoClient(mongoUri);

// --- Feedback API ---
// Accepts: { name, email, message }
app.post("/api/feedback", async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!message) return res.status(400).json({ error: "Message is required" });
    await mongoClient.connect();
    const doc = {
      name: name || null,
      email: email || null,
      message,
      createdAt: new Date(),
      userAgent: req.headers["user-agent"] || null,
    };
    await mongoClient.db("feedback_db").collection("feedback").insertOne(doc);
    res.json({ ok: true });
  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
});

// --- Auth helpers ---
const JWT_SECRET = process.env.JWT_SECRET || "secret";

async function usersCol() {
  await mongoClient.connect();
  return mongoClient.db("auth_db").collection("users");
}

function signToken(user) {
  return jwt.sign(
    { id: user._id?.toString(), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// --- Local Auth Routes ---
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    const col = await usersCol();
    const existing = await col.findOne({ email });
    if (existing) return res.status(409).json({ error: "User already exists" });
    const hash = await bcrypt.hash(password, 10);
    const ins = await col.insertOne({ email, password: hash, name: name || email, provider: "local", createdAt: new Date() });
    const user = await col.findOne({ _id: ins.insertedId });
    const token = signToken(user);
    res.json({ token, user: { email: user.email, name: user.name } });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    const col = await usersCol();
    const user = await col.findOne({ email });
    if (!user || !user.password) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    const token = signToken(user);
    res.json({ token, user: { email: user.email, name: user.name } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal error" });
  }
});

// Aliases to match current frontend if it calls /api/signup or /api/login
app.post("/api/signup", (req, res) => app._router.handle({ ...req, url: "/api/auth/signup", method: "POST" }, res, () => {}));
app.post("/api/login", (req, res) => app._router.handle({ ...req, url: "/api/auth/login", method: "POST" }, res, () => {}));

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// --- Google OAuth ---
passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID || "1092014372644-0rucepqolk2r7p3559o7jmqmmdhk37kb.apps.googleusercontent.com",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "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",
    callbackURL: "http://localhost:5000/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const col = await usersCol();
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
      if (!email) return done(new Error("No email from Google"));
      let user = await col.findOne({ email });
      if (!user) {
        const ins = await col.insertOne({
          email,
          name: profile.displayName || email,
          provider: "google",
          createdAt: new Date()
        });
        user = await col.findOne({ _id: ins.insertedId });
      }
      return done(null, user);
    } catch (err) {
      done(err);
    }
  }
));

app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: (process.env.FRONTEND_ORIGIN || "http://localhost:3000") + "/login" }),
  (req, res) => {
    const token = signToken(req.user);
    res.redirect(`${process.env.FRONTEND_ORIGIN || "http://localhost:3000"}?token=${encodeURIComponent(token)}`);
  }
);

// Mapping: modelId/twin type → DB + Collection
const mapping = {
  "drillingRig": { db: "upstream_db", collection: "drillingRig" },
  "wellhead": { db: "upstream_db", collection: "wellhead" },
  "compressorStation": { db: "midstream_db", collection: "compressorStations" },
  "pipelineSegment": { db: "midstream_db", collection: "pipelineSegments" },
  "refineryUnit": { db: "downstream_db", collection: "refineryUnits" },
  "retailStation": { db: "downstream_db", collection: "retailStations" },
  "gasTurbine": { db: "power_db", collection: "gasTurbine" },
  "transformer": { db: "power_db", collection: "transformer" },
};

// Helper: get telemetry from MongoDB
async function getTelemetry(twinType, limit = 50) {
  const map = mapping[twinType];
  if (!map) throw new Error(`No mapping for twin type: ${twinType}`);

  const collection = mongoClient.db(map.db).collection(map.collection);
  const data = await collection
    .find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
  return data;
}

// --- Routes ---

// Get all telemetry for a twin type
app.get("/api/telemetry/:twinType", async (req, res) => {
  const { twinType } = req.params;
  const limit = parseInt(req.query.limit) || 50;

  try {
    await mongoClient.connect();
    const data = await getTelemetry(twinType, limit);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get latest telemetry for a twin type
app.get("/api/telemetry/:twinType/latest", async (req, res) => {
  const { twinType } = req.params;

  try {
    await mongoClient.connect();
    const data = await getTelemetry(twinType, 1);
    res.json(data[0] || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get all twin types telemetry at once (dashboard)
app.get("/api/telemetry", async (req, res) => {
  try {
    await mongoClient.connect();
    const result = {};

    for (const twinType of Object.keys(mapping)) {
      result[twinType] = await getTelemetry(twinType, 10); // last 10 records
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Alerts API ---

// Get recent alerts (limit optional, default 50)
app.get("/api/alerts", async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;

  try {
    await mongoClient.connect();
    const alerts = await mongoClient.db("alerts_db").collection("alerts")
      .find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
    res.json(alerts);
  } catch (err) {
    console.error("Error fetching alerts:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Get alerts for a specific twinId
app.get("/api/alerts/:twinId", async (req, res) => {
  const { twinId } = req.params;

  try {
    await mongoClient.connect();
    const alerts = await mongoClient.db("alerts_db").collection("alerts")
      .find({ twinId })
      .sort({ timestamp: -1 })
      .limit(50)
      .toArray();
    res.json(alerts);
  } catch (err) {
    console.error(`Error fetching alerts for ${twinId}:`, err.message);
    res.status(500).json({ error: err.message });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
