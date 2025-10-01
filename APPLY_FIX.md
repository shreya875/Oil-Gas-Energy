# How to Apply the Risk Calculation Fix

## Problem Identified
Your `app.py` uses z-score based risk calculation which doesn't work with uniformly distributed random data. Since your data simulators generate values within normal ranges, there are no outliers, resulting in **risk = 0** for all twins.

## Solution
I've created `app_fixed.py` with a **threshold-based risk calculation** that compares actual sensor values against operational thresholds.

## Apply the Fix

### Option 1: Replace the file (Recommended)
```powershell
cd "c:\Users\admin\Desktop\Capstone Project\OilGasEnergy-Track1"
Copy-Item app_fixed.py backend\env1\app.py -Force
```

### Option 2: Manual replacement
1. Open `app_fixed.py` in the root directory
2. Copy all contents
3. Open `backend\env1\app.py`
4. Replace all contents with the copied code
5. Save the file

## What Changed

### 1. Added Operational Thresholds
The fix defines realistic thresholds based on your data generation ranges:

```python
THRESHOLDS = {
    "drillingRig": {
        "torque": {"warning": 1600, "critical": 1800, "direction": "high"},
        "pressure": {"warning": 85, "critical": 95, "direction": "high"},
        "vibration": {"warning": 12, "critical": 14, "direction": "high"},
    },
    # ... more thresholds for each twin type
}
```

### 2. New Risk Calculation Function
```python
def calculate_threshold_risk(row: pd.Series, coll: str) -> float:
    """
    Calculate risk based on how close values are to operational thresholds.
    Returns a risk score between 0 and 1.
    """
```

This function:
- Compares each sensor value against warning and critical thresholds
- Returns 0.5-1.0 for values between warning and critical
- Returns 1.0 for values exceeding critical thresholds
- Handles both "high" (risk when value is too high) and "low" (risk when value is too low) directions

### 3. Updated Risk Calculation Logic
Instead of:
```python
# OLD - doesn't work with uniform random data
z = (X_all - X_all.mean()) / X_all.std(ddof=0).replace(0,1)
row_risk = (np.abs(z) > 2).mean(axis=1).fillna(0.0)
row_risk = np.clip(row_risk*5,0,1)
```

Now uses:
```python
# NEW - threshold-based
row_risks = []
for idx, row in subset.iterrows():
    risk = calculate_threshold_risk(row, coll)
    row_risks.append(risk)
```

## Test the Fix

1. **Apply the fix** using one of the options above

2. **Restart Streamlit**:
```powershell
cd backend\env1
streamlit run app.py
```

3. **Check the results**:
   - Risk values should now be between 0.2 and 0.8 (depending on current sensor values)
   - Expected downtime and revenue loss should be non-zero
   - Severity should vary between "low", "medium", and "high"

## Expected Results

With the fixed code, you should see:
- **drillingRig**: Risk ~0.4-0.6 (torque often near 1600, pressure moderate)
- **wellhead**: Risk ~0.3-0.5 (temperature and pressure vary)
- **gasTurbine**: Risk ~0.5-0.7 (temperature often high, 600-800°C)
- **transformer**: Risk ~0.4-0.6 (voltage varies 200-400kV)

## Adjust Thresholds (Optional)

If you want to fine-tune the risk levels, edit the `THRESHOLDS` dictionary in `app.py`:

- **Lower thresholds** = Higher risk scores
- **Higher thresholds** = Lower risk scores

Example:
```python
"drillingRig": {
    "torque": {"warning": 1400, "critical": 1600, "direction": "high"},  # More sensitive
    # ...
}
```

## Troubleshooting

**If risk is still 0:**
1. Check that MongoDB has data: `use upstream_db` then `db.drillingRig.find().limit(1)`
2. Verify data simulators are running
3. Check Streamlit console for errors

**If risk is too high/low:**
- Adjust the thresholds in the `THRESHOLDS` dictionary
- The thresholds are based on your data generation ranges in `sendAMQP.js`
