"""
Create and save the Malaria disease prediction model bundle.

Trains three models on SMOTE-oversampled data:
  - Random Forest (baseline ensemble)
  - XGBoost      (gradient-boosted trees)
  - DNN          (Multi-Layer Perceptron, sklearn)

Bundle saved to: models/malaria_model.joblib
"""

import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
import xgboost as xgb

try:
    from imblearn.over_sampling import SMOTE
    _SMOTE_OK = True
except ImportError:
    _SMOTE_OK = False
    print("[WARNING] imbalanced-learn not found – skipping SMOTE. pip install imbalanced-learn")

FEATURES = [
    "rainfall_mm", "temperature_c", "humidity_percent",
    "stagnant_water_index", "population_density", "prior_cases",
    "bed_net_coverage", "elevation_m"
]

# ── Synthetic data generation ───────────────────────────────────────────────
np.random.seed(7)
n_samples = 1500

X = pd.DataFrame({
    "rainfall_mm":          np.random.uniform(0, 400, n_samples),
    "temperature_c":        np.random.uniform(18, 32, n_samples),
    "humidity_percent":     np.random.uniform(60, 95, n_samples),
    "stagnant_water_index": np.random.uniform(0, 1, n_samples),
    "population_density":   np.random.uniform(50, 3000, n_samples),
    "prior_cases":          np.random.randint(0, 100, n_samples),
    "bed_net_coverage":     np.random.uniform(0, 1, n_samples),
    "elevation_m":          np.random.uniform(0, 1500, n_samples),
})

risk_score = (
    (X["rainfall_mm"] > 200).astype(int) * 2 +
    (X["temperature_c"] > 25).astype(int) * 2 +
    (X["stagnant_water_index"] > 0.5).astype(int) * 3 +
    (X["bed_net_coverage"] < 0.4).astype(int) * 2 +
    (X["elevation_m"] < 500).astype(int) * 1 +
    (X["prior_cases"] > 30).astype(int) * 2 +
    np.random.normal(0, 1, n_samples)
)
y = (risk_score > 5).astype(int)

print(f"Malaria dataset: {n_samples} samples  |  outbreak rate before SMOTE: {y.mean():.1%}")

# ── SMOTE ───────────────────────────────────────────────────────────────────
X_arr = X.values
smote_applied = False

if _SMOTE_OK:
    smote = SMOTE(random_state=7, k_neighbors=5)
    X_res, y_res = smote.fit_resample(X_arr, y)
    smote_applied = True
    print(f"After SMOTE: {len(y_res)} samples  |  outbreak rate: {y_res.mean():.1%}")
else:
    X_res, y_res = X_arr, y.values


# ── Helper ───────────────────────────────────────────────────────────────────
def _fit_bundle(clf, X_train, y_train):
    sc = StandardScaler()
    Xs = sc.fit_transform(X_train)
    clf.fit(Xs, y_train)
    y_pred = clf.predict(Xs)
    y_prob = clf.predict_proba(Xs)[:, 1]
    metrics = {
        'accuracy': round(accuracy_score(y_train, y_pred), 4),
        'f1':       round(f1_score(y_train, y_pred, zero_division=0), 4),
        'roc_auc':  round(roc_auc_score(y_train, y_prob), 4),
    }
    return {'model': clf, 'scaler': sc, 'features': FEATURES, 'metrics': metrics}


# ── Train Random Forest ──────────────────────────────────────────────────────
print("\nTraining Random Forest...")
rf_bundle = _fit_bundle(
    RandomForestClassifier(n_estimators=200, class_weight='balanced', random_state=7, n_jobs=-1),
    X_res, y_res
)
print(f"  RF   → Acc={rf_bundle['metrics']['accuracy']}  F1={rf_bundle['metrics']['f1']}  AUC={rf_bundle['metrics']['roc_auc']}")

# ── Train XGBoost ────────────────────────────────────────────────────────────
print("Training XGBoost...")
n_pos = int(np.sum(y_res == 1)); n_neg = len(y_res) - n_pos
xgb_bundle = _fit_bundle(
    xgb.XGBClassifier(
        n_estimators=200, max_depth=6, learning_rate=0.05,
        scale_pos_weight=n_neg / max(n_pos, 1),
        use_label_encoder=False, eval_metric='logloss', random_state=7
    ),
    X_res, y_res
)
print(f"  XGB  → Acc={xgb_bundle['metrics']['accuracy']}  F1={xgb_bundle['metrics']['f1']}  AUC={xgb_bundle['metrics']['roc_auc']}")

# ── Train DNN ────────────────────────────────────────────────────────────────
print("Training DNN (MLP)...")
dnn_bundle = _fit_bundle(
    MLPClassifier(
        hidden_layer_sizes=(256, 128, 64, 32),
        activation='relu', solver='adam',
        learning_rate='adaptive', learning_rate_init=1e-3,
        alpha=1e-4, max_iter=500,
        early_stopping=True, validation_fraction=0.15, n_iter_no_change=20,
        random_state=7
    ),
    X_res, y_res
)
print(f"  DNN  → Acc={dnn_bundle['metrics']['accuracy']}  F1={dnn_bundle['metrics']['f1']}  AUC={dnn_bundle['metrics']['roc_auc']}")

# ── Save ─────────────────────────────────────────────────────────────────────
bundle = {
    'random_forest': rf_bundle,
    'xgboost': xgb_bundle,
    'dnn': dnn_bundle,
    'features': FEATURES,
    'disease': 'malaria',
    'smote_applied': smote_applied,
}

out = Path(__file__).parent.parent / 'models' / 'malaria_model.joblib'
out.parent.mkdir(parents=True, exist_ok=True)
joblib.dump(bundle, out)
print(f"\nMalaria model bundle saved to {out}")
