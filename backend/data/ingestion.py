"""
Data ingestion module for loading and normalizing dengue datasets
"""
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Optional, List, Dict, Any, Union
from datetime import datetime
from loguru import logger

from .schema import (
    DatasetType, 
    TemporalResolution,
    NormalizedRecord,
    DatasetMetadata,
    infer_dataset_type, 
    get_column_mapping,
    COLUMN_MAPPINGS
)


class DatasetLoader:
    """Flexible dataset loader with schema inference and normalization"""
    
    def __init__(self, source_path: Union[str, Path]):
        self.source_path = Path(source_path)
        self.raw_df: Optional[pd.DataFrame] = None
        self.normalized_df: Optional[pd.DataFrame] = None
        self.dataset_type: Optional[DatasetType] = None
        self.metadata: Optional[DatasetMetadata] = None
        
    def load(self, nrows: Optional[int] = None) -> pd.DataFrame:
        """Load raw data from CSV file"""
        logger.info(f"Loading dataset from {self.source_path}")
        
        if not self.source_path.exists():
            raise FileNotFoundError(f"Dataset not found: {self.source_path}")
        
        self.raw_df = pd.read_csv(self.source_path, nrows=nrows)
        
        # Infer dataset type
        self.dataset_type = infer_dataset_type(self.raw_df.columns.tolist())
        logger.info(f"Inferred dataset type: {self.dataset_type}")
        
        return self.raw_df
    
    def normalize(self) -> pd.DataFrame:
        """Normalize column names and data types"""
        if self.raw_df is None:
            raise ValueError("No data loaded. Call load() first.")
        
        df = self.raw_df.copy()
        
        # Get column mapping for this dataset type
        column_mapping = get_column_mapping(self.dataset_type)
        
        # Rename columns
        rename_dict = {k: v for k, v in column_mapping.items() if k in df.columns}
        df = df.rename(columns=rename_dict)
        
        # Process based on dataset type
        if self.dataset_type == DatasetType.OPENDENGUE:
            df = self._normalize_opendengue(df)
        elif self.dataset_type == DatasetType.DENGAI:
            df = self._normalize_dengai(df)
        else:
            df = self._normalize_custom(df)
        
        self.normalized_df = df
        self._generate_metadata()
        
        return self.normalized_df
    
    def _normalize_opendengue(self, df: pd.DataFrame) -> pd.DataFrame:
        """Normalize OpenDengue dataset"""
        # Parse dates
        df['date_start'] = pd.to_datetime(df['date_start'])
        df['date_end'] = pd.to_datetime(df['date_end'])
        
        # Create unified region name
        df['region'] = df.apply(
            lambda row: self._build_region_name(row), axis=1
        )
        
        # Map temporal resolution
        res_mapping = {
            'Week': TemporalResolution.WEEKLY,
            'Month': TemporalResolution.MONTHLY,
            'Year': TemporalResolution.YEARLY,
        }
        df['temporal_resolution'] = df['temporal_resolution'].map(res_mapping)
        
        # Ensure cases is numeric
        df['cases'] = pd.to_numeric(df['cases'], errors='coerce').fillna(0).astype(int)
        
        # Select and order columns
        cols = ['region', 'country', 'state', 'district', 'date_start', 'date_end', 
                'cases', 'temporal_resolution']
        available_cols = [c for c in cols if c in df.columns]
        
        return df[available_cols]
    
    def _normalize_dengai(self, df: pd.DataFrame) -> pd.DataFrame:
        """Normalize DengAI dataset"""
        # Create date from year and week
        df['date_start'] = pd.to_datetime(
            df['year'].astype(str) + '-W' + df['week'].astype(str).str.zfill(2) + '-1',
            format='%Y-W%W-%w'
        )
        df['date_end'] = df['date_start'] + pd.Timedelta(days=6)
        
        # Convert temperature from Kelvin if needed
        if 'temp_k' in df.columns:
            df['temp_c'] = df['temp_k'] - 273.15
        if 'temp_max_k' in df.columns:
            df['temp_max_c'] = df['temp_max_k'] - 273.15
        if 'temp_min_k' in df.columns:
            df['temp_min_c'] = df['temp_min_k'] - 273.15
            
        df['temporal_resolution'] = TemporalResolution.WEEKLY
        
        # Ensure cases is numeric
        if 'cases' in df.columns:
            df['cases'] = pd.to_numeric(df['cases'], errors='coerce').fillna(0).astype(int)
        
        return df
    
    def _normalize_custom(self, df: pd.DataFrame) -> pd.DataFrame:
        """Normalize custom dataset with flexible schema detection"""
        # Try to detect and normalize common column patterns
        column_patterns = {
            'date': ['date', 'datetime', 'time', 'period', 'week_start'],
            'cases': ['cases', 'count', 'dengue', 'total', 'confirmed'],
            'region': ['region', 'location', 'city', 'district', 'area', 'place'],
            'temp': ['temp', 'temperature'],
            'rain': ['rain', 'rainfall', 'precipitation', 'precip'],
            'humidity': ['humid', 'rh', 'relative_humidity'],
        }
        
        for target, patterns in column_patterns.items():
            for col in df.columns:
                col_lower = col.lower()
                if any(p in col_lower for p in patterns):
                    if target == 'date' and 'date_start' not in df.columns:
                        df['date_start'] = pd.to_datetime(df[col], errors='coerce')
                    elif target == 'cases' and 'cases' not in df.columns:
                        df['cases'] = pd.to_numeric(df[col], errors='coerce').fillna(0).astype(int)
                    elif target == 'region' and 'region' not in df.columns:
                        df['region'] = df[col].astype(str)
                    elif target == 'temp' and 'temp_c' not in df.columns:
                        df['temp_c'] = pd.to_numeric(df[col], errors='coerce')
                    elif target == 'rain' and 'rainfall_mm' not in df.columns:
                        df['rainfall_mm'] = pd.to_numeric(df[col], errors='coerce')
                    elif target == 'humidity' and 'humidity_pct' not in df.columns:
                        df['humidity_pct'] = pd.to_numeric(df[col], errors='coerce')
                    break
        
        df['temporal_resolution'] = TemporalResolution.WEEKLY
        
        return df
    
    def _build_region_name(self, row: pd.Series) -> str:
        """Build hierarchical region name"""
        parts = []
        for level in ['country', 'state', 'district']:
            if level in row and pd.notna(row[level]) and row[level] != 'NA':
                parts.append(str(row[level]))
        return ' > '.join(parts) if parts else 'Unknown'
    
    def _generate_metadata(self):
        """Generate metadata for the loaded dataset"""
        if self.normalized_df is None:
            return
        
        df = self.normalized_df
        
        self.metadata = DatasetMetadata(
            source=str(self.source_path),
            dataset_type=self.dataset_type,
            date_range={
                'start': str(df['date_start'].min()) if 'date_start' in df.columns else 'unknown',
                'end': str(df['date_start'].max()) if 'date_start' in df.columns else 'unknown',
            },
            regions=df['region'].unique().tolist()[:100] if 'region' in df.columns else [],
            total_records=len(df),
            features_available=[c for c in df.columns if c not in ['region', 'date_start', 'date_end']],
            temporal_resolution=TemporalResolution.WEEKLY
        )
    
    def get_metadata(self) -> Optional[DatasetMetadata]:
        """Return dataset metadata"""
        return self.metadata


def load_multiple_datasets(paths: List[Union[str, Path]]) -> pd.DataFrame:
    """Load and merge multiple datasets"""
    all_dfs = []
    
    for path in paths:
        try:
            loader = DatasetLoader(path)
            loader.load()
            df = loader.normalize()
            df['source'] = Path(path).stem
            all_dfs.append(df)
            logger.info(f"Loaded {len(df)} records from {path}")
        except Exception as e:
            logger.error(f"Failed to load {path}: {e}")
    
    if not all_dfs:
        raise ValueError("No datasets were successfully loaded")
    
    # Concatenate all datasets
    combined = pd.concat(all_dfs, ignore_index=True)
    logger.info(f"Combined dataset has {len(combined)} records")
    
    return combined
