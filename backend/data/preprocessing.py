"""
Data preprocessing module for dengue outbreak prediction
"""
import pandas as pd
import numpy as np
from typing import Optional, List, Tuple
from datetime import datetime, timedelta
from loguru import logger

from .schema import TemporalResolution


class DataPreprocessor:
    """Preprocessor for dengue and climate data"""
    
    def __init__(self, target_resolution: TemporalResolution = TemporalResolution.WEEKLY):
        self.target_resolution = target_resolution
        
    def preprocess(self, df: pd.DataFrame) -> pd.DataFrame:
        """Main preprocessing pipeline"""
        logger.info(f"Preprocessing {len(df)} records")
        
        df = self._ensure_date_columns(df)
        df = self._convert_to_weekly(df)
        df = self._handle_missing_values(df)
        df = self._add_temporal_features(df)
        
        logger.info(f"Preprocessed data has {len(df)} records")
        return df
    
    def _ensure_date_columns(self, df: pd.DataFrame) -> pd.DataFrame:
        """Ensure date columns are properly formatted"""
        df = df.copy()
        
        if 'date_start' in df.columns:
            df['date_start'] = pd.to_datetime(df['date_start'])
        if 'date_end' in df.columns:
            df['date_end'] = pd.to_datetime(df['date_end'])
            
        # Create date column from date_start for simplicity
        if 'date_start' in df.columns:
            df['date'] = df['date_start']
            
        return df
    
    def _convert_to_weekly(self, df: pd.DataFrame) -> pd.DataFrame:
        """Convert all data to weekly resolution"""
        df = df.copy()
        
        if 'temporal_resolution' not in df.columns:
            df['temporal_resolution'] = TemporalResolution.WEEKLY
            return df
        
        # Process monthly data - distribute across weeks
        monthly_mask = df['temporal_resolution'] == TemporalResolution.MONTHLY
        if monthly_mask.any():
            monthly_df = df[monthly_mask]
            weekly_rows = []
            
            for _, row in monthly_df.iterrows():
                weeks_in_month = 4  # Approximate
                weekly_cases = row['cases'] / weeks_in_month
                
                start_date = row['date_start']
                for w in range(weeks_in_month):
                    new_row = row.copy()
                    new_row['date_start'] = start_date + timedelta(weeks=w)
                    new_row['date_end'] = new_row['date_start'] + timedelta(days=6)
                    new_row['cases'] = int(weekly_cases)
                    new_row['temporal_resolution'] = TemporalResolution.WEEKLY
                    weekly_rows.append(new_row)
            
            if weekly_rows:
                expanded_monthly = pd.DataFrame(weekly_rows)
                df = pd.concat([df[~monthly_mask], expanded_monthly], ignore_index=True)
        
        # Process yearly data - distribute across weeks
        yearly_mask = df['temporal_resolution'] == TemporalResolution.YEARLY
        if yearly_mask.any():
            yearly_df = df[yearly_mask]
            weekly_rows = []
            
            for _, row in yearly_df.iterrows():
                weeks_in_year = 52
                weekly_cases = row['cases'] / weeks_in_year
                
                start_date = row['date_start']
                for w in range(weeks_in_year):
                    new_row = row.copy()
                    new_row['date_start'] = start_date + timedelta(weeks=w)
                    new_row['date_end'] = new_row['date_start'] + timedelta(days=6)
                    new_row['cases'] = int(weekly_cases)
                    new_row['temporal_resolution'] = TemporalResolution.WEEKLY
                    weekly_rows.append(new_row)
            
            if weekly_rows:
                expanded_yearly = pd.DataFrame(weekly_rows)
                df = pd.concat([df[~yearly_mask], expanded_yearly], ignore_index=True)
        
        df['temporal_resolution'] = TemporalResolution.WEEKLY
        return df
    
    def _handle_missing_values(self, df: pd.DataFrame) -> pd.DataFrame:
        """Handle missing values in the dataset"""
        df = df.copy()
        
        # Numeric columns to fill
        numeric_cols = ['cases', 'temp_c', 'temp_min_c', 'temp_max_c', 
                       'rainfall_mm', 'humidity_pct']
        
        for col in numeric_cols:
            if col in df.columns:
                # Forward fill then backward fill within each region
                if 'region' in df.columns:
                    df[col] = df.groupby('region')[col].transform(
                        lambda x: x.ffill().bfill()
                    )
                else:
                    df[col] = df[col].ffill().bfill()
                
                # Fill remaining NaNs with column median
                if df[col].isna().any():
                    df[col] = df[col].fillna(df[col].median())
        
        # Fill cases with 0 if still NaN
        if 'cases' in df.columns:
            df['cases'] = df['cases'].fillna(0).astype(int)
        
        return df
    
    def _add_temporal_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add temporal features from date"""
        df = df.copy()
        
        if 'date_start' in df.columns:
            df['week_of_year'] = df['date_start'].dt.isocalendar().week
            df['month'] = df['date_start'].dt.month
            df['year'] = df['date_start'].dt.year
            
            # Cyclical encoding for week and month
            df['week_sin'] = np.sin(2 * np.pi * df['week_of_year'] / 52)
            df['week_cos'] = np.cos(2 * np.pi * df['week_of_year'] / 52)
            df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
            df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
        
        return df


class ClimateEnricher:
    """Enrich dengue data with climate variables"""
    
    def __init__(self, climate_df: Optional[pd.DataFrame] = None):
        self.climate_df = climate_df
        
    def enrich(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add climate features to dengue data"""
        df = df.copy()
        
        climate_cols = ['temp_c', 'temp_min_c', 'temp_max_c', 'rainfall_mm', 'humidity_pct']
        has_climate = any(col in df.columns and df[col].notna().any() for col in climate_cols)
        
        if has_climate:
            logger.info("Dataset already has climate data")
            return df
        
        if self.climate_df is not None:
            df = self._merge_climate_data(df)
        else:
            # Generate synthetic climate data based on region/season
            df = self._generate_synthetic_climate(df)
        
        return df
    
    def _merge_climate_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Merge external climate data"""
        # Match on region and week
        if 'region' in df.columns and 'region' in self.climate_df.columns:
            df = df.merge(
                self.climate_df[['region', 'date_start', 'temp_c', 'rainfall_mm', 'humidity_pct']],
                on=['region', 'date_start'],
                how='left'
            )
        return df
    
    def _generate_synthetic_climate(self, df: pd.DataFrame) -> pd.DataFrame:
        """Generate realistic synthetic climate data"""
        logger.info("Generating synthetic climate data")
        df = df.copy()
        
        if 'week_of_year' not in df.columns and 'date_start' in df.columns:
            df['week_of_year'] = df['date_start'].dt.isocalendar().week
        
        if 'week_of_year' in df.columns:
            # Temperature: tropical pattern (24-32°C, peaks in summer)
            base_temp = 28
            df['temp_c'] = base_temp + 4 * np.sin(2 * np.pi * (df['week_of_year'] - 12) / 52)
            df['temp_c'] += np.random.normal(0, 1.5, len(df))
            df['temp_min_c'] = df['temp_c'] - 4 + np.random.normal(0, 0.5, len(df))
            df['temp_max_c'] = df['temp_c'] + 4 + np.random.normal(0, 0.5, len(df))
            
            # Rainfall: monsoon pattern (peaks in rainy season)
            base_rain = 50
            df['rainfall_mm'] = base_rain + 80 * np.sin(2 * np.pi * (df['week_of_year'] - 26) / 52)
            df['rainfall_mm'] = df['rainfall_mm'].clip(lower=0)
            df['rainfall_mm'] += np.random.exponential(20, len(df))
            
            # Humidity: correlates with rainfall
            df['humidity_pct'] = 60 + 20 * np.sin(2 * np.pi * (df['week_of_year'] - 26) / 52)
            df['humidity_pct'] += np.random.normal(0, 5, len(df))
            df['humidity_pct'] = df['humidity_pct'].clip(30, 100)
        else:
            # Fallback random values
            n = len(df)
            df['temp_c'] = np.random.normal(28, 3, n)
            df['temp_min_c'] = df['temp_c'] - 4
            df['temp_max_c'] = df['temp_c'] + 4
            df['rainfall_mm'] = np.random.exponential(50, n)
            df['humidity_pct'] = np.random.normal(75, 10, n).clip(30, 100)
        
        return df


class DatasetMerger:
    """Merge and align multiple datasets"""
    
    def merge_datasets(
        self, 
        datasets: List[pd.DataFrame],
        align_temporal: bool = True,
        align_spatial: bool = True
    ) -> pd.DataFrame:
        """Merge multiple preprocessed datasets"""
        if not datasets:
            raise ValueError("No datasets provided")
        
        if len(datasets) == 1:
            return datasets[0]
        
        # Concatenate all datasets
        combined = pd.concat(datasets, ignore_index=True)
        
        # Remove duplicates based on region and date
        if 'region' in combined.columns and 'date_start' in combined.columns:
            # Keep the record with most non-null values
            combined['non_null_count'] = combined.notna().sum(axis=1)
            combined = combined.sort_values('non_null_count', ascending=False)
            combined = combined.drop_duplicates(subset=['region', 'date_start'], keep='first')
            combined = combined.drop(columns=['non_null_count'])
        
        # Sort by region and date
        sort_cols = []
        if 'region' in combined.columns:
            sort_cols.append('region')
        if 'date_start' in combined.columns:
            sort_cols.append('date_start')
        if sort_cols:
            combined = combined.sort_values(sort_cols).reset_index(drop=True)
        
        logger.info(f"Merged dataset has {len(combined)} records")
        return combined
