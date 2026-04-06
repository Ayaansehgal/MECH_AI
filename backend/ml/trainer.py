"""
Model training orchestrator
"""
import numpy as np
import time
from pathlib import Path
from typing import Dict, Any, Optional, List, Tuple
from datetime import datetime
from loguru import logger

from sklearn.model_selection import TimeSeriesSplit
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix
)

from .models import get_model, BaseModel
from .features import FeatureEngineer
from .labels import LabelGenerator


class ModelTrainer:
    """Orchestrator for training outbreak prediction models"""
    
    def __init__(
        self,
        model_type: str = "xgboost",
        prediction_horizon: int = 4,
        threshold_percentile: float = 75.0,
        n_cv_splits: int = 5
    ):
        self.model_type = model_type
        self.prediction_horizon = prediction_horizon
        self.threshold_percentile = threshold_percentile
        self.n_cv_splits = n_cv_splits
        
        self.feature_engineer = FeatureEngineer()
        self.label_generator = LabelGenerator(
            threshold_percentile=threshold_percentile,
            prediction_horizon=prediction_horizon
        )
        self.model: Optional[BaseModel] = None
        self.metrics: Dict[str, float] = {}
        self.training_time: float = 0
        
    def train(
        self,
        df,
        save_path: Optional[Path] = None
    ) -> Dict[str, Any]:
        """Full training pipeline"""
        start_time = time.time()
        logger.info(f"Starting training pipeline with {self.model_type} model")
        
        # Feature engineering
        df = self.feature_engineer.create_features(df)
        
        # Generate labels
        df = self.label_generator.generate_labels(df)
        
        # Prepare training data
        X, y, feature_names, metadata = self.feature_engineer.prepare_for_training(df)
        
        if len(X) == 0:
            raise ValueError("No valid training samples after preprocessing")
        
        # Cross-validation
        cv_metrics = self._cross_validate(X, y, feature_names)
        
        # Train final model on all data
        self.model = get_model(self.model_type)
        self.model.fit(X, y, feature_names)
        
        # Calculate final metrics
        y_pred = self.model.predict(X)
        y_proba = self.model.predict_proba(X)
        
        self.metrics = {
            'accuracy': accuracy_score(y, y_pred),
            'precision': precision_score(y, y_pred, zero_division=0),
            'recall': recall_score(y, y_pred, zero_division=0),
            'f1': f1_score(y, y_pred, zero_division=0),
            'roc_auc': roc_auc_score(y, y_proba) if len(np.unique(y)) > 1 else 0.5,
            **{f'cv_{k}': v for k, v in cv_metrics.items()}
        }
        
        self.training_time = time.time() - start_time
        
        # Save model if path provided
        if save_path:
            self.model.save(save_path)
        
        # Get feature importance
        feature_importance = self.model.get_feature_importance()
        top_features = sorted(
            feature_importance.items(), 
            key=lambda x: x[1], 
            reverse=True
        )[:10]
        
        # Convert numpy types to Python native types for JSON serialization
        def to_python(val):
            if isinstance(val, (np.floating, np.integer)):
                return float(val)
            return val
        
        metrics_clean = {k: to_python(v) for k, v in self.metrics.items()}
        
        result = {
            'model_id': self.model.model_id,
            'model_type': self.model_type,
            'metrics': metrics_clean,
            'feature_importance': [{'name': k, 'importance': to_python(v)} for k, v in top_features],
            'training_samples': len(X),
            'training_time_seconds': self.training_time,
            'metadata': metadata
        }
        
        logger.info(f"Training complete. F1: {self.metrics['f1']:.3f}, ROC-AUC: {self.metrics['roc_auc']:.3f}")
        
        return result
    
    def _cross_validate(
        self,
        X: np.ndarray,
        y: np.ndarray,
        feature_names: List[str]
    ) -> Dict[str, float]:
        """Perform time-series cross-validation"""
        tscv = TimeSeriesSplit(n_splits=self.n_cv_splits)
        
        cv_scores = {
            'precision': [],
            'recall': [],
            'f1': [],
            'roc_auc': []
        }
        
        for fold, (train_idx, val_idx) in enumerate(tscv.split(X)):
            X_train, X_val = X[train_idx], X[val_idx]
            y_train, y_val = y[train_idx], y[val_idx]
            
            # Skip folds with single class
            if len(np.unique(y_train)) < 2 or len(np.unique(y_val)) < 2:
                continue
            
            model = get_model(self.model_type)
            model.fit(X_train, y_train, feature_names)
            
            y_pred = model.predict(X_val)
            y_proba = model.predict_proba(X_val)
            
            cv_scores['precision'].append(precision_score(y_val, y_pred, zero_division=0))
            cv_scores['recall'].append(recall_score(y_val, y_pred, zero_division=0))
            cv_scores['f1'].append(f1_score(y_val, y_pred, zero_division=0))
            cv_scores['roc_auc'].append(roc_auc_score(y_val, y_proba))
        
        return {k: np.mean(v) if v else 0 for k, v in cv_scores.items()}
    
    def evaluate_early_warning(
        self,
        df,
        model: BaseModel = None
    ) -> Dict[str, float]:
        """Evaluate early warning accuracy"""
        if model is None:
            model = self.model
        
        if model is None:
            raise ValueError("No model available for evaluation")
        
        # Feature engineering
        df = self.feature_engineer.create_features(df)
        df = self.label_generator.generate_labels(df)
        
        # Prepare data
        X, y, feature_names, _ = self.feature_engineer.prepare_for_training(df)
        
        # Predict
        y_pred = model.predict(X)
        y_proba = model.predict_proba(X)
        
        # Calculate metrics
        true_positives = ((y == 1) & (y_pred == 1)).sum()
        actual_outbreaks = (y == 1).sum()
        predicted_outbreaks = (y_pred == 1).sum()
        
        early_warning_rate = true_positives / max(actual_outbreaks, 1)
        false_alarm_rate = (predicted_outbreaks - true_positives) / max(predicted_outbreaks, 1)
        
        return {
            'early_warning_rate': early_warning_rate,
            'false_alarm_rate': false_alarm_rate,
            'precision': precision_score(y, y_pred, zero_division=0),
            'recall': recall_score(y, y_pred, zero_division=0),
            'f1': f1_score(y, y_pred, zero_division=0)
        }
    
    def get_model(self) -> Optional[BaseModel]:
        """Get the trained model"""
        return self.model
