"""
Model explainability using SHAP
"""
import numpy as np
from typing import Dict, List, Any, Optional
from loguru import logger

try:
    import shap
    SHAP_AVAILABLE = True
except ImportError:
    SHAP_AVAILABLE = False
    logger.warning("SHAP not available, using fallback feature importance")


class ModelExplainer:
    """Generate explanations for model predictions"""
    
    def __init__(self, model, feature_names: List[str]):
        self.model = model
        self.feature_names = feature_names
        self.explainer = None
        self._initialize_explainer()
        
    def _initialize_explainer(self):
        """Initialize SHAP explainer"""
        if not SHAP_AVAILABLE:
            return
        
        try:
            # Use TreeExplainer for tree-based models
            if hasattr(self.model, 'model') and hasattr(self.model.model, 'feature_importances_'):
                self.explainer = shap.TreeExplainer(self.model.model)
                logger.info("Initialized SHAP TreeExplainer")
        except Exception as e:
            logger.warning(f"Could not initialize SHAP explainer: {e}")
    
    def explain_prediction(
        self,
        X: np.ndarray,
        top_k: int = 5
    ) -> Dict[str, Any]:
        """Explain a single prediction or batch of predictions"""
        
        if X.ndim == 1:
            X = X.reshape(1, -1)
        
        # Scale features if model has scaler
        if hasattr(self.model, 'scaler'):
            X_scaled = self.model.scaler.transform(X)
        else:
            X_scaled = X
        
        result = {
            'features': [],
            'top_factors': [],
            'natural_language_explanation': ''
        }
        
        if SHAP_AVAILABLE and self.explainer is not None:
            result = self._explain_with_shap(X_scaled, top_k)
        else:
            result = self._explain_with_importance(X, top_k)
        
        return result
    
    def _explain_with_shap(
        self,
        X_scaled: np.ndarray,
        top_k: int
    ) -> Dict[str, Any]:
        """Generate SHAP-based explanations"""
        try:
            shap_values = self.explainer.shap_values(X_scaled)
            
            # Handle binary classification
            if isinstance(shap_values, list):
                shap_values = shap_values[1]  # Get positive class
            
            # Average across samples if multiple
            if shap_values.ndim > 1 and shap_values.shape[0] > 1:
                mean_shap = np.mean(np.abs(shap_values), axis=0)
            else:
                mean_shap = np.abs(shap_values.flatten())
            
            # Create feature importance list
            feature_importance = []
            for i, (name, shap_val) in enumerate(zip(self.feature_names, mean_shap)):
                # Get direction (positive or negative contribution)
                if shap_values.ndim > 1:
                    direction = "increases" if np.mean(shap_values[:, i]) > 0 else "decreases"
                else:
                    direction = "increases" if shap_values.flatten()[i] > 0 else "decreases"
                
                feature_importance.append({
                    'name': name,
                    'importance': float(shap_val),
                    'direction': direction
                })
            
            # Sort by importance
            feature_importance.sort(key=lambda x: x['importance'], reverse=True)
            top_features = feature_importance[:top_k]
            
            # Generate natural language explanation
            explanation = self._generate_explanation(top_features)
            
            return {
                'features': feature_importance,
                'top_factors': [f['name'] for f in top_features],
                'natural_language_explanation': explanation
            }
            
        except Exception as e:
            logger.error(f"SHAP explanation failed: {e}")
            return self._explain_with_importance(X_scaled, top_k)
    
    def _explain_with_importance(
        self,
        X: np.ndarray,
        top_k: int
    ) -> Dict[str, Any]:
        """Fallback to feature importance-based explanation"""
        
        importance = self.model.get_feature_importance()
        
        feature_importance = [
            {'name': name, 'importance': float(imp), 'direction': 'unknown'}
            for name, imp in importance.items()
        ]
        
        feature_importance.sort(key=lambda x: x['importance'], reverse=True)
        top_features = feature_importance[:top_k]
        
        explanation = self._generate_explanation(top_features)
        
        return {
            'features': feature_importance,
            'top_factors': [f['name'] for f in top_features],
            'natural_language_explanation': explanation
        }
    
    def _generate_explanation(self, top_features: List[Dict]) -> str:
        """Generate human-readable explanation"""
        if not top_features:
            return "No significant risk factors identified."
        
        explanations = []
        
        for f in top_features[:3]:
            name = f['name']
            direction = f.get('direction', 'affects')
            
            # Parse feature name for better readability
            readable_name = self._make_readable(name)
            
            if direction == 'increases':
                explanations.append(f"{readable_name} is contributing to increased risk")
            elif direction == 'decreases':
                explanations.append(f"{readable_name} is contributing to decreased risk")
            else:
                explanations.append(f"{readable_name} is a significant factor")
        
        return ". ".join(explanations) + "."
    
    def _make_readable(self, feature_name: str) -> str:
        """Convert feature name to readable format"""
        readable = feature_name.replace('_', ' ').replace('lag', 'from')
        
        mappings = {
            'temp c': 'temperature',
            'temp min c': 'minimum temperature',
            'temp max c': 'maximum temperature',
            'rainfall mm': 'rainfall',
            'humidity pct': 'humidity',
            'cases': 'recent dengue cases',
            'roll mean': 'average',
            'roll std': 'variability in',
            'from 1': '1 week ago',
            'from 2': '2 weeks ago',
            'from 4': '4 weeks ago',
            'breeding index': 'mosquito breeding conditions'
        }
        
        for old, new in mappings.items():
            readable = readable.replace(old, new)
        
        return readable.strip().capitalize()
    
    def get_global_importance(self) -> List[Dict[str, Any]]:
        """Get global feature importance"""
        importance = self.model.get_feature_importance()
        
        result = [
            {'name': name, 'importance': float(imp)}
            for name, imp in sorted(importance.items(), key=lambda x: x[1], reverse=True)
        ]
        
        return result
