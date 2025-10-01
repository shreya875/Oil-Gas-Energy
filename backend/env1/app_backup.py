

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

def build_labels(features: pd.DataFrame) -> pd.Series:
    feat_only = features.select_dtypes(include=[np.number]).drop(columns=[c for c in ("twinId",) if c in features.columns], errors="ignore")
    if feat_only.empty:
        return pd.Series([0]*len(features), index=features.index)
    z = (feat_only - feat_only.mean()) / (feat_only.std(ddof=0).replace(0,1))
    risky = (np.abs(z) > 2).any(axis=1).astype(int)
    return risky

def train_model(features: pd.DataFrame, labels: pd.Series):
    X = features.select_dtypes(include=[np.number]).drop(columns=[c for c in ("twinId",) if c in features.columns], errors="ignore")
    y = labels
    feature_names = list(X.columns)
    if X.shape[1] == 0:
        feature_names = ["f0"]
    if X.empty or len(np.unique(y))==1:
        n_features = max(1,len(feature_names))
        model = RandomForestClassifier(n_estimators=50, random_state=42)
        X_syn_np = np.random.randn(20,n_features)
        X_syn = pd.DataFrame(X_syn_np, columns=feature_names)
        y_syn = np.random.randint(0,2,size=X_syn.shape[0])
        model.fit(X_syn, y_syn)
        return model, feature_names
    X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=0.25,random_state=42,stratify=y)
    model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
    with st.expander("Model report", expanded=False):
        st.json(report)
    return model, feature_names

def estimate_costs(prob: float, coll: str, hours_horizon: float) -> Dict[str,float]:
    cfg = DEFAULT_COSTS.get(coll, {"revenue_per_hour":500.0,"maintenance_base":2500.0})
    rev_per_hr = cfg["revenue_per_hour"]
    maint_base = cfg["maintenance_base"]
    expected_downtime = hours_horizon*prob*0.25
    revenue_loss = expected_downtime*rev_per_hr
    maintenance_cost = maint_base*(0.5+1.5*prob)
    return {
        "expected_downtime_hours": round(expected_downtime,2),
        "revenue_loss": round(revenue_loss,2),
        "maintenance_cost": round(maintenance_cost,2)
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
    horizon_hours = st.slider("Horizon (hours)", min_value=12, max_value=336, value=72, step=12)

    st.header("Costs")
    cost_overrides = {}
    for _, coll in selected_pairs:
        cfg = DEFAULT_COSTS.get(coll, {"revenue_per_hour":500.0,"maintenance_base":2500.0})
        with st.expander(f"{coll}"):
            rph = st.number_input(f"{coll} revenue/hr", min_value=0.0, value=float(cfg["revenue_per_hour"]), step=50.0, key=f"rph_{coll}")
            mbase = st.number_input(f"{coll} maintenance_base", min_value=0.0, value=float(cfg["maintenance_base"]), step=100.0, key=f"mbase_{coll}")
            cost_overrides[coll] = {"revenue_per_hour": rph, "maintenance_base": mbase}

    if st.button("Apply Costs"):
        for k,v in cost_overrides.items():
            DEFAULT_COSTS[k] = v
        st.success("Cost overrides applied.")

# --- Main ---
client = get_mongo_client(mongo_uri)
results_rows, time_rows = [],[]

for db_name, coll in selected_pairs:
    docs = load_docs(client, db_name, coll, limit)
    df = to_df(docs)
    if df.empty:
        st.warning(f"No data for {db_name}.{coll}")
        continue

    twins = df["twinId"].dropna().unique().tolist() if "twinId" in df.columns else [None]
    for twin in twins:
        subset = df if twin is None else df[df["twinId"]==twin]
        if subset.empty:
            continue

        X_all = subset.select_dtypes(include=[np.number]).drop(columns=[c for c in ("twinId","_ts") if c in subset.columns], errors="ignore")
        if X_all.empty:
            row_risk = pd.Series([0.0]*len(subset), index=subset.index)
        else:
            z = (X_all - X_all.mean()) / X_all.std(ddof=0).replace(0,1)
            row_risk = (np.abs(z) > 2).mean(axis=1).fillna(0.0)
            row_risk = np.clip(row_risk*5,0,1)

        for ts_val,r_val in zip(subset["_ts"], row_risk):
            time_rows.append({"collection": coll,"twinId": twin,"_ts": ts_val,"risk": float(r_val)})

        avg_risk = float(np.clip(row_risk.mean(),0,1))
        severity = "high" if avg_risk>=0.66 else ("medium" if avg_risk>=0.33 else "low")
        costs = estimate_costs(avg_risk, coll, horizon_hours)

        results_rows.append({
            "db": db_name,
            "collection": coll,
            "twinId": twin,
            "risk": round(avg_risk,3),
            "severity": severity,
            "horizonHours": horizon_hours,
            **costs
        })

# --- Display Table ---
if results_rows:
    res_df = pd.DataFrame(results_rows)
    order = {"high":2,"medium":1,"low":0}
    res_df["sev_order"] = res_df["severity"].map(order)
    res_df = res_df.sort_values(["sev_order","risk"],ascending=[False,False]).drop(columns=["sev_order"]).reset_index(drop=True)
    st.subheader("Predictions")
    st.dataframe(res_df,use_container_width=True)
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
        fig, axes = plt.subplots(1,n,figsize=(6*n,4), squeeze=False)
        for i, coll in enumerate(sector_colls):
            ax = axes[0][i]
            cdf = sub[sub["collection"]==coll]
            for twin, grp in cdf.groupby("twinId"):
                grp = grp.sort_values("_ts")
                ax.plot(grp["_ts"], grp["risk"], label=str(twin))
            ax.set_title(coll)
            ax.set_ylim(0,1)
            ax.set_ylabel("Risk")
            ax.set_xlabel("Time")
            ax.axhline(0.33,color="orange",linestyle="--")
            ax.axhline(0.66,color="red",linestyle="--")
            ax.legend(fontsize=8)
            ax.grid(True, linestyle="--", alpha=0.5)
        plt.tight_layout()
        st.pyplot(fig, clear_figure=True)

st.caption(f"Generated at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
