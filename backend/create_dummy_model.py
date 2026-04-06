
import joblib
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from pathlib import Path

# Define feature names based on expected inputs
FEATURES = [
    "rainfall_mm",
    "temperature_c",
    "humidity_percent",
    "ndvi_index",  # Vegetation index
    "population_density",
    "prior_cases"
]

def create_dummy_model():
    """Generates a dummy Random Forest model and saves it."""
    print("Generating dummy training data...")
    
    # Generate synthetic data
    np.random.seed(42)
    n_samples = 1000
    
    X = pd.DataFrame({
        "rainfall_mm": np.random.uniform(0, 300, n_samples),
        "temperature_c": np.random.uniform(20, 35, n_samples),
        "humidity_percent": np.random.uniform(50, 95, n_samples),
        "ndvi_index": np.random.uniform(0, 1, n_samples),
        "population_density": np.random.uniform(100, 5000, n_samples),
        "prior_cases": np.random.randint(0, 50, n_samples)
    })
    
    # Simple logic for target: High rainfall + high temp + prior cases = Outbreak
    risk_score = (
        (X["rainfall_mm"] > 150).astype(int) * 2 +
        (X["temperature_c"] > 28).astype(int) * 2 +
        (X["prior_cases"] > 10).astype(int) * 3 +
        np.random.normal(0, 1, n_samples)
    )
    
    y = (risk_score > 3).astype(int) # 0 = No Outbreak, 1 = Outbreak
    
    # Train model
    print("Training Random Forest model...")
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X, y)
    
    # Save model
    models_dir = Path(__file__).parent.parent / "models"
    models_dir.mkdir(exist_ok=True, parents=True)
    model_path = models_dir / "pretrained_model.joblib"
    
    joblib.dump(clf, model_path)
    print(f"Model saved to {model_path}")

    # Verify loading
    loaded_model = joblib.load(model_path)
    print("Verification: Model loaded successfully.")
    print("Expected features:", FEATURES)

if __name__ == "__main__":
    create_dummy_model()
