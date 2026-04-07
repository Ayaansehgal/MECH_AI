"""
ML models for dengue outbreak prediction
Includes: XGBoost, Random Forest, DNN (MLP), LSTM (fallback) models
         + SMOTE oversampling utility for class imbalance correction
"""
import numpy as np
import joblib
from pathlib import Path
from typing import Dict, Any, Optional, List, Tuple
from datetime import datetime
from abc import ABC, abstractmethod
from loguru import logger

from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
import xgboost as xgb

try:
    from imblearn.over_sampling import SMOTE
    _SMOTE_AVAILABLE = True
except ImportError:
    _SMOTE_AVAILABLE = False
    logger.warning("imbalanced-learn not installed - SMOTE will be skipped. "
                   "Install with: pip install imbalanced-learn")


def apply_smote(
    X: np.ndarray,
    y: np.ndarray,
    random_state: int = 42,
    k_neighbors: int = 5
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Apply SMOTE (Synthetic Minority Over-sampling Technique) to balance classes.

    Parameters
    ----------
    X : array-like of shape (n_samples, n_features)
    y : array-like of shape (n_samples,)
    random_state : int
    k_neighbors : int  - number of nearest neighbours used to generate synthetic samples

    Returns
    -------
    X_res, y_res : resampled arrays with balanced class distribution
    """
    if not _SMOTE_AVAILABLE:
        logger.warning("SMOTE skipped: imbalanced-learn not available.")
        return X, y

    minority_count = int(np.sum(y == 1))
    if minority_count < k_neighbors + 1:
        logger.warning(
            f"SMOTE skipped: minority class has only {minority_count} samples "
            f"(need > {k_neighbors}). Returning original data."
        )
        return X, y

    smote = SMOTE(random_state=random_state, k_neighbors=k_neighbors)
    X_res, y_res = smote.fit_resample(X, y)

    logger.info(
        f"SMOTE applied: {len(y)} -> {len(y_res)} samples "
        f"(minority: {minority_count} -> {int(np.sum(y_res == 1))})"
    )
    return X_res, y_res


class BaseModel(ABC):
    """Abstract base class for prediction models"""
    
    def __init__(self, model_id: Optional[str] = None):
        self.model_id = model_id or f"model_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names: List[str] = []
        self.is_fitted = False
        
    @abstractmethod
    def fit(self, X: np.ndarray, y: np.ndarray) -> 'BaseModel':
        """Fit the model"""
        pass
    
    @abstractmethod
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Make predictions"""
        pass
    
    @abstractmethod
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict probabilities"""
        pass
    
    def save(self, path: Path):
        """Save model to disk"""
        path = Path(path)
        path.mkdir(parents=True, exist_ok=True)
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'feature_names': self.feature_names,
            'model_id': self.model_id,
            'model_type': self.__class__.__name__
        }
        
        save_path = path / f"{self.model_id}.joblib"
        joblib.dump(model_data, save_path)
        logger.info(f"Model saved to {save_path}")
        
    @classmethod
    def load(cls, path: Path) -> 'BaseModel':
        """Load model from disk"""
        model_data = joblib.load(path)
        
        instance = cls(model_id=model_data['model_id'])
        instance.model = model_data['model']
        instance.scaler = model_data['scaler']
        instance.feature_names = model_data['feature_names']
        instance.is_fitted = True
        
        logger.info(f"Model loaded from {path}")
        return instance


class XGBoostModel(BaseModel):
    """XGBoost classifier for outbreak prediction"""
    
    def __init__(
        self,
        model_id: Optional[str] = None,
        n_estimators: int = 100,
        max_depth: int = 6,
        learning_rate: float = 0.1,
        **kwargs
    ):
        super().__init__(model_id)
        self.model = xgb.XGBClassifier(
            n_estimators=n_estimators,
            max_depth=max_depth,
            learning_rate=learning_rate,
            use_label_encoder=False,
            eval_metric='logloss',
            random_state=42,
            **kwargs
        )
        
    def fit(self, X: np.ndarray, y: np.ndarray, feature_names: List[str] = None) -> 'XGBoostModel':
        """Fit the XGBoost model"""
        self.feature_names = feature_names or [f"f{i}" for i in range(X.shape[1])]
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Handle class imbalance
        n_pos = y.sum()
        n_neg = len(y) - n_pos
        scale_pos_weight = n_neg / max(n_pos, 1)
        self.model.set_params(scale_pos_weight=scale_pos_weight)
        
        self.model.fit(X_scaled, y)
        self.is_fitted = True
        
        logger.info(f"XGBoost model fitted with {len(y)} samples")
        return self
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak labels"""
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)
    
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak probabilities"""
        X_scaled = self.scaler.transform(X)
        return self.model.predict_proba(X_scaled)[:, 1]
    
    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance scores"""
        if not self.is_fitted:
            return {}
        
        importance = self.model.feature_importances_
        return dict(zip(self.feature_names, importance))


class RandomForestModel(BaseModel):
    """Random Forest classifier for outbreak prediction"""
    
    def __init__(
        self,
        model_id: Optional[str] = None,
        n_estimators: int = 100,
        max_depth: int = 10,
        **kwargs
    ):
        super().__init__(model_id)
        self.model = RandomForestClassifier(
            n_estimators=n_estimators,
            max_depth=max_depth,
            class_weight='balanced',
            random_state=42,
            n_jobs=-1,
            **kwargs
        )
        
    def fit(self, X: np.ndarray, y: np.ndarray, feature_names: List[str] = None) -> 'RandomForestModel':
        """Fit the Random Forest model"""
        self.feature_names = feature_names or [f"f{i}" for i in range(X.shape[1])]
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        self.model.fit(X_scaled, y)
        self.is_fitted = True
        
        logger.info(f"Random Forest model fitted with {len(y)} samples")
        return self
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak labels"""
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)
    
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak probabilities"""
        X_scaled = self.scaler.transform(X)
        return self.model.predict_proba(X_scaled)[:, 1]
    
    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance scores"""
        if not self.is_fitted:
            return {}
        
        importance = self.model.feature_importances_
        return dict(zip(self.feature_names, importance))


class DNNModel(BaseModel):
    """
    Deep Neural Network (Multi-Layer Perceptron) classifier for outbreak prediction.

    Uses sklearn's MLPClassifier with:
      - Configurable hidden layers (default: 256 -> 128 -> 64 -> 32)
      - ReLU activations
      - Adam optimiser with adaptive learning rate
      - L2 regularisation (alpha) to prevent over-fitting
      - Early stopping based on validation loss
    """

    def __init__(
        self,
        model_id: Optional[str] = None,
        hidden_layer_sizes: Tuple = (256, 128, 64, 32),
        activation: str = "relu",
        learning_rate_init: float = 1e-3,
        alpha: float = 1e-4,          # L2 regularisation strength
        max_iter: int = 500,
        early_stopping: bool = True,
        validation_fraction: float = 0.15,
        n_iter_no_change: int = 20,
        random_state: int = 42,
        **kwargs
    ):
        super().__init__(model_id)
        self.model = MLPClassifier(
            hidden_layer_sizes=hidden_layer_sizes,
            activation=activation,
            solver="adam",
            learning_rate="adaptive",
            learning_rate_init=learning_rate_init,
            alpha=alpha,
            max_iter=max_iter,
            early_stopping=early_stopping,
            validation_fraction=validation_fraction,
            n_iter_no_change=n_iter_no_change,
            random_state=random_state,
            **kwargs
        )

    def fit(
        self,
        X: np.ndarray,
        y: np.ndarray,
        feature_names: List[str] = None
    ) -> 'DNNModel':
        """Fit the DNN model (features are scaled internally)."""
        self.feature_names = feature_names or [f"f{i}" for i in range(X.shape[1])]
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        self.is_fitted = True
        logger.info(
            f"DNN model fitted | layers: {self.model.hidden_layer_sizes} "
            f"| iters: {self.model.n_iter_} | samples: {len(y)}"
        )
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak labels."""
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak probabilities (positive class)."""
        X_scaled = self.scaler.transform(X)
        return self.model.predict_proba(X_scaled)[:, 1]

    def get_feature_importance(self) -> Dict[str, float]:
        """
        Approximate feature importance via weight magnitude in the first layer.
        Returns normalised absolute-weight sums per input feature.
        """
        if not self.is_fitted or not hasattr(self.model, 'coefs_'):
            return {}
        first_layer_weights = np.abs(self.model.coefs_[0])   # shape (n_features, n_neurons)
        importance = first_layer_weights.sum(axis=1)
        importance = importance / importance.sum() if importance.sum() > 0 else importance
        return dict(zip(self.feature_names, importance))


class LSTMModel(BaseModel):
    """LSTM model for time-series outbreak prediction (placeholder)"""
    
    def __init__(self, model_id: Optional[str] = None, sequence_length: int = 8, **kwargs):
        super().__init__(model_id)
        self.sequence_length = sequence_length
        self._use_fallback = True
        
        # Note: TensorFlow/Keras would be imported here
        # For now, fall back to XGBoost
        logger.warning("LSTM model not fully implemented, using XGBoost fallback")
        self._fallback = XGBoostModel(model_id=model_id)
    
    def fit(self, X: np.ndarray, y: np.ndarray, feature_names: List[str] = None) -> 'LSTMModel':
        """Fit the model"""
        self.feature_names = feature_names or [f"f{i}" for i in range(X.shape[1])]
        self._fallback.fit(X, y, feature_names)
        self.is_fitted = True
        return self
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak labels"""
        return self._fallback.predict(X)
    
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict outbreak probabilities"""
        return self._fallback.predict_proba(X)
    
    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance scores"""
        return self._fallback.get_feature_importance()


def get_model(model_type: str, **kwargs) -> BaseModel:
    """Factory function to get model by type.
    
    Available types: 'xgboost', 'rf'/'random_forest', 'dnn', 'lstm'
    """
    models = {
        'xgboost': XGBoostModel,
        'rf': RandomForestModel,
        'random_forest': RandomForestModel,
        'dnn': DNNModel,
        'lstm': LSTMModel,
    }
    
    model_class = models.get(model_type.lower())
    if model_class is None:
        raise ValueError(f"Unknown model type: {model_type}. Available: {list(models.keys())}")
    
    return model_class(**kwargs)
