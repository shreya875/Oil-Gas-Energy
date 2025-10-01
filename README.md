# Oil & Gas Energy Digital Twin Platform

A comprehensive digital twin platform for monitoring and predictive maintenance across the oil & gas energy value chain, including upstream, midstream, downstream, and power generation operations.

## 🌟 Overview

This platform integrates Azure Digital Twins with real-time IoT data simulation, MongoDB storage, and a modern React frontend to provide:

- **Real-time monitoring** of assets across the energy value chain
- **Predictive maintenance** using machine learning algorithms
- **Risk assessment** based on operational thresholds
- **Interactive dashboards** for each sector (Upstream, Midstream, Downstream, Power Generation)
- **Alert management** for critical equipment conditions
- **User authentication** with local and Google OAuth support

## 🏗️ Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  Data Simulators│─────▶│ Azure Digital    │─────▶│   MongoDB       │
│  (IoT Devices)  │      │ Twins (ADT)      │      │   Databases     │
└─────────────────┘      └──────────────────┘      └─────────────────┘
                                                            │
                                                            ▼
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  React Frontend │◀─────│  Express Backend │◀─────│  ML Prediction  │
│  (Dashboard)    │      │  (REST API)      │      │  (Streamlit)    │
└─────────────────┘      └──────────────────┘      └─────────────────┘
```

## 📁 Project Structure

```
OilGasEnergy-Track1/
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components (Dashboard, Upstream, etc.)
│   │   └── App.jsx        # Main application component
│   └── package.json
│
├── dataSimulators/        # IoT device simulators
│   ├── server.js          # Express API server (auth, feedback, data)
│   ├── sendAMQP.js        # IoT device data generator
│   ├── updateTwinAndStore.js  # ADT update & MongoDB storage
│   └── package.json
│
├── digitalTwin/           # Azure Digital Twins management
│   ├── uploadModels.js    # Upload DTDL models to ADT
│   ├── createTwin.js      # Create digital twin instances
│   ├── createRelationship.js  # Define twin relationships
│   └── listTwin.js        # Query existing twins
│
├── backend/env1/          # Predictive maintenance ML app
│   └── app.py             # Streamlit dashboard with ML models
│
└── app_fixed.py           # Fixed version with threshold-based risk
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **Python** (3.8 or higher)
- **MongoDB** (local or cloud instance)
- **Azure Account** with Digital Twins service
- **npm** or **yarn** package manager

### Environment Variables

Create a `.env` file in the `digitalTwin/` directory:

```env
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
ADT_ENDPOINT=https://your-adt-instance.api.wcus.digitaltwins.azure.net
```

Create a `.env` file in the `dataSimulators/` directory:

```env
MONGO_URI=mongodb://localhost:27017
JWT_SECRET=your-secret-key
FRONTEND_ORIGINS=http://localhost:3000,http://localhost:3001
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Installation

#### 1. Frontend Setup

```powershell
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000`

#### 2. Backend API Setup

```powershell
cd dataSimulators
npm install
node server.js
```

The API server will run on `http://localhost:5000`

#### 3. Digital Twin Setup

```powershell
cd digitalTwin
npm install

# Upload DTDL models to Azure Digital Twins
node uploadModels.js

# Create twin instances
node createTwin.js

# Create relationships between twins
node createRelationship.js
```

#### 4. Data Simulators

```powershell
cd dataSimulators

# Start IoT device simulators
node sendAMQP.js
```

#### 5. Predictive Maintenance Dashboard

```powershell
cd backend/env1

# Install Python dependencies
pip install streamlit pandas numpy pymongo scikit-learn matplotlib

# Run Streamlit app
streamlit run app.py
```

The Streamlit dashboard will run on `http://localhost:8501`

## 🎯 Features

### Digital Twin Models

The platform models the following asset types:

**Upstream:**
- **Drilling Rigs**: Torque, pressure, vibration monitoring
- **Wellheads**: Pressure, temperature, flow rate tracking

**Midstream:**
- **Compressor Stations**: Status, energy consumption
- **Pipeline Segments**: Pressure, flow rate, temperature

**Downstream:**
- **Refinery Units**: Temperature, pressure, throughput
- **Retail Stations**: Fuel inventory, sales tracking

**Power Generation:**
- **Gas Turbines**: Temperature, pressure, vibration
- **Transformers**: Voltage, current monitoring

### Frontend Features

- **Dashboard**: Overview of all sectors with real-time metrics
- **Sector Views**: Dedicated pages for Upstream, Midstream, Downstream, and Power Generation
- **Analytics**: Average analytics across time periods
- **Alerts**: Real-time alerts for critical conditions
- **Maintenance**: Predictive maintenance scheduling
- **Authentication**: Login/Signup with local and Google OAuth
- **Integration**: API integration documentation

### Backend API Endpoints

- `POST /api/signup` - User registration
- `POST /api/login` - User authentication
- `GET /api/me` - Get current user
- `POST /api/feedback` - Submit user feedback
- `GET /api/google` - Google OAuth login
- `GET /api/google/callback` - Google OAuth callback

### Predictive Maintenance

The ML-powered predictive maintenance system:

1. **Fetches real-time data** from MongoDB
2. **Calculates risk scores** based on operational thresholds
3. **Trains Random Forest models** for failure prediction
4. **Estimates costs** including downtime and maintenance
5. **Visualizes risk trends** over time per sector

#### Risk Calculation

Risk is calculated using threshold-based analysis:

- **Warning threshold**: Risk 0.5-0.66 (Medium)
- **Critical threshold**: Risk 0.66-1.0 (High)
- **Normal operation**: Risk 0-0.33 (Low)

## 📊 Data Flow

1. **IoT Simulators** (`sendAMQP.js`) generate sensor data
2. **Azure Digital Twins** receives and processes telemetry
3. **MongoDB** stores historical data in sector-specific databases:
   - `upstream_db`: drillingRig, wellhead
   - `midstream_db`: compressorStations, pipelineSegments
   - `downstream_db`: refineryUnits, retailStations
   - `power_db`: gasTurbine, transformer
4. **Express API** serves data to frontend
5. **React Frontend** displays real-time dashboards
6. **Streamlit ML App** analyzes data for predictive insights

## 🔧 Configuration

### Adjusting Risk Thresholds

Edit the `THRESHOLDS` dictionary in `backend/env1/app.py`:

```python
THRESHOLDS = {
    "drillingRig": {
        "torque": {"warning": 1600, "critical": 1800, "direction": "high"},
        "pressure": {"warning": 85, "critical": 95, "direction": "high"},
        # ... more thresholds
    },
}
```

### Customizing Cost Estimates

Modify `DEFAULT_COSTS` in `backend/env1/app.py`:

```python
DEFAULT_COSTS = {
    "drillingRig": {"revenue_per_hour": 1200.0, "maintenance_base": 8000.0},
    # ... more cost configurations
}
```

## 🐛 Troubleshooting

### No data in dashboards
- Ensure MongoDB is running: `mongod`
- Check data simulators are active: `node sendAMQP.js`
- Verify MongoDB connection in `.env`

### Risk scores showing 0
- Apply the fix from `APPLY_FIX.md`
- Use `app_fixed.py` instead of the original `app.py`

### Frontend not connecting to backend
- Check CORS settings in `dataSimulators/server.js`
- Verify `FRONTEND_ORIGINS` in `.env`
- Ensure backend is running on port 5000

### Azure Digital Twins errors
- Verify Azure credentials in `.env`
- Check ADT endpoint URL
- Ensure models are uploaded: `node uploadModels.js`

## 📚 API Documentation

### Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Example API Calls

**Login:**
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

**Submit Feedback:**
```bash
curl -X POST http://localhost:5000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "message": "Great platform!"}'
```

## 🧪 Testing

### Frontend Tests
```powershell
cd frontend
npm test
```

### Backend Tests
```powershell
cd dataSimulators
npm test
```

## 🛠️ Technology Stack

**Frontend:**
- React 19
- Material-UI (MUI)
- React Router
- Chart.js / Recharts
- Axios

**Backend:**
- Express.js 5
- MongoDB
- JWT Authentication
- Passport.js (Google OAuth)
- bcrypt.js

**IoT & Digital Twins:**
- Azure Digital Twins
- Azure IoT Device SDK
- DTDL (Digital Twins Definition Language)

**Machine Learning:**
- Python 3.8+
- Streamlit
- scikit-learn (Random Forest)
- pandas, numpy
- matplotlib

## 📝 License

ISC

## 👥 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📧 Support

For issues and questions:
- Check the troubleshooting section
- Review `APPLY_FIX.md` for known issues
- Submit feedback through the platform's feedback form

## 🔮 Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Advanced ML models (LSTM, Prophet)
- [ ] Mobile application
- [ ] Multi-tenant support
- [ ] Enhanced visualization with 3D models
- [ ] Integration with SCADA systems
- [ ] Automated maintenance scheduling
- [ ] Cost optimization recommendations

---

**Built for the Oil & Gas Energy Industry** | Powered by Azure Digital Twins & Machine Learning
