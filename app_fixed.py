import os
from datetime import datetime
from typing import List, Dict, Any

import numpy as np
import pandas as pd
import streamlit as st
import matplotlib.pyplot as plt
from pymongo import MongoClient
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# --- Config ---
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

DB_STRUCTURE = {
    "upstream_db": ["drillingRig", "wellhead"],
    "midstream_db": ["compressorStations", "pipelineSegments"],
    "downstream_db": ["refineryUnits", "retailStations"],
    "power_db": ["gasTurbine", "transformer"],
}

DEFAULT_COSTS = {
    "drillingRig": {"revenue_per_hour": 1200.0, "maintenance_base": 8000.0},
    "wellhead": {"revenue_per_hour": 450.0, "maintenance_base": 3000.0},
    "compressorStations": {"revenue_per_hour": 500.0, "maintenance_base": 2500.0},
    "pipelineSegments": {"revenue_per_hour": 700.0, "maintenance_base": 4000.0},
    "refineryUnits": {"revenue_per_hour": 2000.0, "maintenance_base": 15000.0},
    "retailStations": {"revenue_per_hour": 300.0, "maintenance_base": 1500.0},
    "gasTurbine": {"revenue_per_hour": 1500.0, "maintenance_base": 10000.0},
    "transformer": {"revenue_per_hour": 600.0, "maintenance_base": 5000.0},
}

# FIXED: Define operational thresholds based on your data generation ranges
THRESHOLDS = {
    "drillingRig": {
        "torque": {"warning": 1600, "critical": 1800, "direction": "high"},
        "pressure": {"warning": 85, "critical": 95, "direction": "high"},
        "vibration": {"warning": 12, "critical": 14, "direction": "high"},
    },
    "wellhead": {
        "pressure": {"warning": 105, "critical": 115, "direction": "high"},
        "temperature": {"warning": 80, "critical": 85, "direction": "high"},
        "flowRate": {"warning": 110, "critical": 120, "direction": "low"},
    },
    "compressorStations": {
        "energyConsumption": {"warning": 1200, "critical": 1400, "direction": "high"},
    },
    "pipelineSegments": {
        "pressure": {"warning": 50, "critical": 55, "direction": "high"},
        "flowRate": {"warning": 120, "critical": 100, "direction": "low"},
        "temperature": {"warning": 35, "critical": 38, "direction": "high"},
    },
    "refineryUnits": {
        "temperature": {"warning": 350, "critical": 380, "direction": "high"},
        "pressure": {"warning": 17, "critical": 19, "direction": "high"},
        "throughput": {"warning": 1200, "critical": 1000, "direction": "low"},
    },
    "retailStations": {
        "fuelInventory": {"warning": 6000, "critical": 5500, "direction": "low"},
        "sales": {"warning": 400, "critical": 450, "direction": "high"},
    },
    "gasTurbine": {
        "temperature": {"warning": 750, "critical": 780, "direction": "high"},
        "pressure": {"warning": 22, "critical": 24, "direction": "high"},
        "vibration": {"warning": 6.5, "critical": 7.5, "direction": "high"},
    },
    "transformer": {
        "voltage": {"warning": 360, "critical": 380, "direction": "high"},
        "current": {"warning": 270, "critical": 290, "direction": "high"},
    },
}

# --- Helpers ---
@st.cache_resource(show_spinner=False)
def get_mongo_client(uri: str):
    return MongoClient(uri)

def load_docs(client: MongoClient, db_name: str, coll: str, limit: int = 1000) -> List[Dict[str, Any]]:
    db = client[db_name]
    cursor = db[coll].find({}).sort("timestamp", -1).limit(limit)
    return list(cursor)

def to_df(docs: List[Dict[str, Any]]) -> pd.DataFrame:
    if not docs:
        return pd.DataFrame()
    df = pd.DataFrame(docs)
    if "timestamp" in df.columns:
        df["_ts"] = pd.to_datetime(df["timestamp"], errors="coerce")
    else:
        df["_ts"] = pd.to_datetime(datetime.now())
    df = df.drop(columns=[c for c in ["_id"] if c in df.columns], errors="ignore")
    num_df = df.select_dtypes(include=[np.number]).copy()
    if "twinId" in df.columns:
        num_df["twinId"] = df["twinId"]
    if "_ts" in df.columns:
        num_df["_ts"] = df["_ts"]
    return num_df

def calculate_threshold_risk(row: pd.Series, coll: str) -> float:
    """
    Calculate risk based on how close values are to operational thresholds.
    Returns a risk score between 0 and 1.
    """
    if coll not in THRESHOLDS:
        return 0.0
    
    thresholds = THRESHOLDS[coll]
    risk_scores = []
    
    for feature, limits in thresholds.items():
        if feature not in row or pd.isna(row[feature]):
            continue
        
        value = float(row[feature])
        warning = limits["warning"]
        critical = limits["critical"]
        direction = limits["direction"]
        
        if direction == "high":
            # Risk increases as value approaches/exceeds thresholds
            if value >= critical:
                risk_scores.append(1.0)  # Critical - full risk
            elif value >= warning:
                # Linear interpolation between warning and critical
                risk_scores.append(0.5 + 0.5 * (value - warning) / (critical - warning))
            else:
                # Below warning - calculate proximity
                risk_scores.append(max(0, min(0.5, value / warning * 0.5)))
        else:  # direction == "low"
            # Risk increases as value drops below thresholds
            if value <= critical:
                risk_scores.append(1.0)  # Critical - full risk
            elif value <= warning:
                # Linear interpolation between critical and warning
                risk_scores.append(0.5 + 0.5 * (warning - value) / (warning - critical))
            else:
                # Above warning - low risk
                risk_scores.append(max(0, min(0.3, (1 - value / warning) * 0.3)))
    
    # Return average risk across all features
    return float(np.clip(np.mean(risk_scores) if risk_scores else 0.0, 0, 1))

def build_labels(features: pd.DataFrame, coll: str) -> pd.Series:
    """Build labels based on threshold violations"""
    labels = []
    for idx, row in features.iterrows():
        risk = calculate_threshold_risk(row, coll)
        # Label as failure if risk > 0.5
        labels.append(1 if risk > 0.5 else 0)
    return pd.Series(labels, index=features.index)

def train_model(features: pd.DataFrame, labels: pd.Series):
    X = features.select_dtypes(include=[np.number]).drop(columns=[c for c in ("twinId",) if c in features.columns], errors="ignore")
    y = labels
    feature_names = list(X.columns)
    if X.shape[1] == 0:
        feature_names = ["f0"]
    
    # Check if we have enough data for proper training
    unique_classes = np.unique(y)
    class_counts = pd.Series(y).value_counts()
    
    # If empty, only one class, or insufficient samples per class, use synthetic data
    if X.empty or len(unique_classes) == 1 or (class_counts < 2).any():
        n_features = max(1, len(feature_names))
        model = RandomForestClassifier(n_estimators=50, random_state=42)
        X_syn_np = np.random.randn(20, n_features)
        X_syn = pd.DataFrame(X_syn_np, columns=feature_names)
        y_syn = np.random.randint(0, 2, size=X_syn.shape[0])
        model.fit(X_syn, y_syn)
        return model, feature_names
    
    # Use stratified split only if we have enough samples in each class
    try:
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    except ValueError:
        # Fall back to non-stratified split if stratification fails
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
    
    model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    # Model report removed for cleaner UI
    return model, feature_names

def estimate_costs(prob: float, coll: str, hours_horizon: float) -> Dict[str, float]:
    cfg = DEFAULT_COSTS.get(coll, {"revenue_per_hour": 500.0, "maintenance_base": 2500.0})
    rev_per_hr = cfg["revenue_per_hour"]
    maint_base = cfg["maintenance_base"]
    expected_downtime = hours_horizon * prob * 0.25
    revenue_loss = expected_downtime * rev_per_hr
    maintenance_cost = maint_base * (0.5 + 1.5 * prob)
    return {
        "expected_downtime_hours": round(expected_downtime, 2),
        "revenue_loss": round(revenue_loss, 2),
        "maintenance_cost": round(maintenance_cost, 2)
    }

# --- UI ---
st.set_page_config(page_title="Predictive Maintenance", layout="wide")
st.title("Predictive Maintenance (Streamlit)")

with st.sidebar:
    st.header("Connection")
    mongo_uri = st.text_input("Mongo URI", value=MONGO_URI)

    st.header("Databases & Collections")
    selected_pairs = []
    for db_name, colls in DB_STRUCTURE.items():
        with st.expander(db_name):
            chosen = st.multiselect(f"{db_name} collections", colls, default=colls)
            for c in chosen:
                selected_pairs.append((db_name, c))

    limit = st.number_input("Fetch last N docs per collection", min_value=1, max_value=5000, value=1000, step=50)
    horizon_hours = st.slider("Horizon (hours)", min_value=12, max_value=336, value=180, step=12)

    st.header("Costs")
    cost_overrides = {}
    for _, coll in selected_pairs:
        cfg = DEFAULT_COSTS.get(coll, {"revenue_per_hour": 500.0, "maintenance_base": 2500.0})
        with st.expander(f"{coll}"):
            rph = st.number_input(f"{coll} revenue/hr", min_value=0.0, value=float(cfg["revenue_per_hour"]), step=50.0, key=f"rph_{coll}")
            mbase = st.number_input(f"{coll} maintenance_base", min_value=0.0, value=float(cfg["maintenance_base"]), step=100.0, key=f"mbase_{coll}")
            cost_overrides[coll] = {"revenue_per_hour": rph, "maintenance_base": mbase}

    if st.button("Apply Costs"):
        for k, v in cost_overrides.items():
            DEFAULT_COSTS[k] = v
        st.success("Cost overrides applied.")

# --- Main ---
client = get_mongo_client(mongo_uri)
results_rows, time_rows = [], []

for db_name, coll in selected_pairs:
    docs = load_docs(client, db_name, coll, limit)
    df = to_df(docs)
    if df.empty:
        st.warning(f"No data for {db_name}.{coll}")
        continue

    twins = df["twinId"].dropna().unique().tolist() if "twinId" in df.columns else [None]
    for twin in twins:
        subset = df if twin is None else df[df["twinId"] == twin]
        if subset.empty:
            continue

        # FIXED: Use threshold-based risk calculation
        row_risks = []
        for idx, row in subset.iterrows():
            risk = calculate_threshold_risk(row, coll)
            row_risks.append(risk)
        
        row_risk = pd.Series(row_risks, index=subset.index)

        # Store time series data
        for ts_val, r_val in zip(subset["_ts"], row_risk):
            time_rows.append({"collection": coll, "twinId": twin, "_ts": ts_val, "risk": float(r_val)})

        # Calculate average risk
        avg_risk = float(np.clip(row_risk.mean(), 0, 1))
        
        # Build labels and train model (for ML-based prediction)
        labels = build_labels(subset, coll)
        model, feature_names = train_model(subset, labels)

        # Use threshold-based risk as primary metric
        severity = "high" if avg_risk >= 0.66 else ("medium" if avg_risk >= 0.33 else "low")
        costs = estimate_costs(avg_risk, coll, horizon_hours)

        results_rows.append({
            "db": db_name,
            "collection": coll,
            "twinId": twin,
            "risk": round(avg_risk, 3),
            "severity": severity,
            "horizonHours": horizon_hours,
            **costs
        })

# --- Display Table ---
if results_rows:
    res_df = pd.DataFrame(results_rows)
    order = {"high": 2, "medium": 1, "low": 0}
    res_df["sev_order"] = res_df["severity"].map(order)
    res_df = res_df.sort_values(["sev_order", "risk"], ascending=[False, False]).drop(columns=["sev_order"]).reset_index(drop=True)
    st.subheader("Predictions")
    st.dataframe(res_df, use_container_width=True)
else:
    st.info("No results to display.")

# --- Risk Over Time Graphs per Sector ---
if time_rows:
    ts_df = pd.DataFrame(time_rows)
    ts_df["_ts"] = pd.to_datetime(ts_df["_ts"])
    sectors = DB_STRUCTURE.keys()
    for sector in sectors:
        sector_colls = DB_STRUCTURE[sector]
        sub = ts_df[ts_df["collection"].isin(sector_colls)]
        if sub.empty:
            continue
        st.markdown(f"### {sector.capitalize()} Sector Risk Over Time")
        n = len(sector_colls)
        fig, axes = plt.subplots(1, n, figsize=(6*n, 4), squeeze=False)
        for i, coll in enumerate(sector_colls):
            ax = axes[0][i]
            cdf = sub[sub["collection"] == coll]
            for twin, grp in cdf.groupby("twinId"):
                grp = grp.sort_values("_ts")
                ax.plot(grp["_ts"], grp["risk"], label=str(twin))
            ax.set_title(coll)
            ax.set_ylim(0, 1)
            ax.set_ylabel("Risk")
            ax.set_xlabel("Time")
            ax.axhline(0.33, color="orange", linestyle="--")
            ax.axhline(0.66, color="red", linestyle="--")
            ax.legend(fontsize=8)
            ax.grid(True, linestyle="--", alpha=0.5)
        plt.tight_layout()
        st.pyplot(fig, clear_figure=True)

st.caption(f"Generated at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
