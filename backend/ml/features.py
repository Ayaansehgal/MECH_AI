"""
Feature engineering module for dengue outbreak prediction
"""
import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional
from loguru import logger


class FeatureEngineer:
    """Generate features for ML models"""
    
    def __init__(
        self,
        lag_weeks: List[int] = [1, 2, 4],
        rolling_window: int = 4,
        include_interactions: bool = True
    ):
        self.lag_weeks = lag_weeks
        self.rolling_window = rolling_window
        self.include_interactions = include_interactions
        self.feature_names: List[str] = []
        
    def create_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create all features from preprocessed data"""
        logger.info("Creating features for ML model")
        
        df = df.copy()
        df = df.sort_values(['region', 'date_start']).reset_index(drop=True)
        
        # Create lag features
        df = self._create_lag_features(df)
        
        # Create rolling statistics
        df = self._create_rolling_features(df)
        
        # Create interaction features
        if self.include_interactions:
            df = self._create_interaction_features(df)
        
        # Create rate of change features
        df = self._create_rate_of_change_features(df)
        
        # Store feature names
        self._store_feature_names(df)
        
        logger.info(f"Created {len(self.feature_names)} features")
        return df
    
    def _create_lag_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create time-lagged features"""
        lag_cols = ['cases', 'temp_c', 'temp_min_c', 'temp_max_c', 
                   'rainfall_mm', 'humidity_pct']
        
        for col in lag_cols:
            if col not in df.columns:
                continue
                
            for lag in self.lag_weeks:
                new_col = f'{col}_lag_{lag}'
                df[new_col] = df.groupby('region')[col].shift(lag)
        
        return df
    
    def _create_rolling_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create rolling window statistics"""
        roll_cols = ['cases', 'temp_c', 'rainfall_mm', 'humidity_pct']
        
        for col in roll_cols:
            if col not in df.columns:
                continue
            
            # Rolling mean
            df[f'{col}_roll_mean_{self.rolling_window}w'] = (
                df.groupby('region')[col]
                .transform(lambda x: x.rolling(self.rolling_window, min_periods=1).mean())
            )
            
            # Rolling std
            df[f'{col}_roll_std_{self.rolling_window}w'] = (
                df.groupby('region')[col]
                .transform(lambda x: x.rolling(self.rolling_window, min_periods=1).std())
            )
            
            # Rolling max
            df[f'{col}_roll_max_{self.rolling_window}w'] = (
                df.groupby('region')[col]
                .transform(lambda x: x.rolling(self.rolling_window, min_periods=1).max())
            )
        
        return df
    
    def _create_interaction_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create interaction features between climate variables"""
        
        if 'temp_c' in df.columns and 'humidity_pct' in df.columns:
            # Heat index approximation
            df['heat_index'] = df['temp_c'] + 0.5 * df['humidity_pct']
        
        if 'temp_c' in df.columns and 'rainfall_mm' in df.columns:
            # Breeding conditions index
            df['breeding_index'] = (
                (df['temp_c'] - 20).clip(lower=0) * 
                np.log1p(df['rainfall_mm'])
            )
        
        if 'temp_c_lag_2' in df.columns and 'rainfall_mm_lag_2' in df.columns:
            # Lagged breeding conditions
            df['breeding_index_lag_2'] = (
                (df['temp_c_lag_2'] - 20).clip(lower=0) * 
                np.log1p(df['rainfall_mm_lag_2'])
            )
        
        # Temperature range
        if 'temp_max_c' in df.columns and 'temp_min_c' in df.columns:
            df['temp_range'] = df['temp_max_c'] - df['temp_min_c']
        
        return df
    
    def _create_rate_of_change_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create rate of change features"""
        change_cols = ['cases', 'temp_c', 'rainfall_mm']
        
        for col in change_cols:
            if col not in df.columns:
                continue
            
            # Week-over-week change
            df[f'{col}_change_1w'] = (
                df.groupby('region')[col].diff(1)
            )
            
            # Percent change
            df[f'{col}_pct_change_1w'] = (
                df.groupby('region')[col].pct_change(1).replace([np.inf, -np.inf], np.nan)
            )
        
        return df
    
    def _store_feature_names(self, df: pd.DataFrame):
        """Store list of feature column names"""
        exclude_cols = [
            'region', 'country', 'state', 'district',
            'date_start', 'date_end', 'date',
            'temporal_resolution', 'source', 'outbreak_label'
        ]
        
        self.feature_names = [
            col for col in df.columns 
            if col not in exclude_cols and df[col].dtype in ['float64', 'int64', 'float32', 'int32']
        ]
    
    def get_feature_names(self) -> List[str]:
        """Get list of feature names"""
        return self.feature_names
    
    def prepare_for_training(
        self, 
        df: pd.DataFrame,
        label_col: str = 'outbreak_label'
    ) -> tuple:
        """Prepare feature matrix X and labels y"""
        
        # Drop rows with NaN in features
        feature_cols = self.feature_names.copy()
        feature_cols = [c for c in feature_cols if c != label_col and c in df.columns]
        
        df_clean = df.dropna(subset=feature_cols + [label_col])
        
        X = df_clean[feature_cols].values
        y = df_clean[label_col].values.astype(int)
        
        # Store metadata
        metadata = {
            'regions': df_clean['region'].unique().tolist() if 'region' in df_clean.columns else [],
            'date_range': {
                'start': str(df_clean['date_start'].min()) if 'date_start' in df_clean.columns else None,
                'end': str(df_clean['date_start'].max()) if 'date_start' in df_clean.columns else None
            },
            'n_samples': len(df_clean),
            'feature_names': feature_cols
        }
        
        logger.info(f"Prepared {len(df_clean)} samples with {len(feature_cols)} features")
        
        return X, y, feature_cols, metadata
