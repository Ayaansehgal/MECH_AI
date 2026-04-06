"""
Label generation for outbreak prediction
"""
import pandas as pd
import numpy as np
from typing import Dict, Optional
from loguru import logger


class LabelGenerator:
    """Generate outbreak labels for supervised learning"""
    
    def __init__(
        self,
        threshold_percentile: float = 75.0,
        prediction_horizon: int = 4,
        min_cases_outbreak: int = 10
    ):
        """
        Args:
            threshold_percentile: Percentile to define outbreak threshold
            prediction_horizon: Weeks ahead to predict
            min_cases_outbreak: Minimum cases to consider as outbreak
        """
        self.threshold_percentile = threshold_percentile
        self.prediction_horizon = prediction_horizon
        self.min_cases_outbreak = min_cases_outbreak
        self.thresholds: Dict[str, float] = {}
        
    def generate_labels(self, df: pd.DataFrame) -> pd.DataFrame:
        """Generate outbreak labels"""
        logger.info(f"Generating outbreak labels with {self.threshold_percentile}th percentile threshold")
        
        df = df.copy()
        df = df.sort_values(['region', 'date_start']).reset_index(drop=True)
        
        # Calculate region-specific thresholds
        self._calculate_thresholds(df)
        
        # Create future cases column (what we're predicting)
        df['future_cases'] = df.groupby('region')['cases'].shift(-self.prediction_horizon)
        
        # Generate binary outbreak labels
        df['outbreak_label'] = df.apply(self._is_outbreak, axis=1)
        
        # Add outbreak risk score (probability-like)
        df['outbreak_risk'] = df.apply(self._calculate_risk_score, axis=1)
        
        # Log statistics
        n_outbreak = (df['outbreak_label'] == 1).sum()
        n_total = df['outbreak_label'].notna().sum()
        logger.info(f"Generated labels: {n_outbreak}/{n_total} outbreaks ({100*n_outbreak/n_total:.1f}%)")
        
        return df
    
    def _calculate_thresholds(self, df: pd.DataFrame):
        """Calculate outbreak threshold for each region"""
        for region in df['region'].unique():
            region_data = df[df['region'] == region]['cases']
            threshold = max(
                region_data.quantile(self.threshold_percentile / 100),
                self.min_cases_outbreak
            )
            self.thresholds[region] = threshold
        
        logger.info(f"Calculated thresholds for {len(self.thresholds)} regions")
    
    def _is_outbreak(self, row: pd.Series) -> Optional[int]:
        """Determine if future period is an outbreak"""
        if pd.isna(row.get('future_cases')):
            return None
        
        region = row.get('region', 'unknown')
        threshold = self.thresholds.get(region, self.min_cases_outbreak)
        
        return 1 if row['future_cases'] >= threshold else 0
    
    def _calculate_risk_score(self, row: pd.Series) -> Optional[float]:
        """Calculate a 0-100 risk score"""
        if pd.isna(row.get('future_cases')):
            return None
        
        region = row.get('region', 'unknown')
        threshold = self.thresholds.get(region, self.min_cases_outbreak)
        
        # Scale to 0-100 based on threshold
        # Score = 50 at threshold, exponential scaling
        ratio = row['future_cases'] / max(threshold, 1)
        
        if ratio <= 0:
            return 0.0
        elif ratio < 1:
            # Below threshold: 0-50
            return 50 * ratio
        else:
            # Above threshold: 50-100 with diminishing returns
            return min(100, 50 + 50 * (1 - np.exp(-(ratio - 1))))
    
    def get_thresholds(self) -> Dict[str, float]:
        """Get calculated thresholds"""
        return self.thresholds
    
    def adjust_threshold(self, new_percentile: float):
        """Adjust threshold for sensitivity tuning"""
        self.threshold_percentile = new_percentile
        logger.info(f"Threshold adjusted to {new_percentile}th percentile")


class OutbreakDetector:
    """Detect and classify outbreak events in historical data"""
    
    def __init__(self, min_duration_weeks: int = 2, min_peak_cases: int = 20):
        self.min_duration_weeks = min_duration_weeks
        self.min_peak_cases = min_peak_cases
        
    def detect_outbreaks(self, df: pd.DataFrame) -> pd.DataFrame:
        """Detect outbreak periods in the data"""
        df = df.copy()
        df['is_outbreak_period'] = 0
        df['outbreak_id'] = None
        
        outbreak_counter = 0
        
        for region in df['region'].unique():
            region_mask = df['region'] == region
            region_df = df[region_mask].sort_values('date_start')
            
            # Calculate baseline (median)
            baseline = region_df['cases'].median()
            threshold = max(baseline * 2, self.min_peak_cases)
            
            # Find contiguous outbreak periods
            above_threshold = region_df['cases'] >= threshold
            
            in_outbreak = False
            outbreak_start = None
            current_outbreak_rows = []
            
            for idx, (_, row) in enumerate(region_df.iterrows()):
                if row['cases'] >= threshold:
                    if not in_outbreak:
                        in_outbreak = True
                        outbreak_start = idx
                        current_outbreak_rows = [row.name]
                    else:
                        current_outbreak_rows.append(row.name)
                else:
                    if in_outbreak:
                        # Check if outbreak meets duration requirement
                        if len(current_outbreak_rows) >= self.min_duration_weeks:
                            outbreak_counter += 1
                            for r in current_outbreak_rows:
                                df.loc[r, 'is_outbreak_period'] = 1
                                df.loc[r, 'outbreak_id'] = outbreak_counter
                        
                        in_outbreak = False
                        current_outbreak_rows = []
            
            # Handle outbreak at end of series
            if in_outbreak and len(current_outbreak_rows) >= self.min_duration_weeks:
                outbreak_counter += 1
                for r in current_outbreak_rows:
                    df.loc[r, 'is_outbreak_period'] = 1
                    df.loc[r, 'outbreak_id'] = outbreak_counter
        
        logger.info(f"Detected {outbreak_counter} outbreak periods")
        return df
