"""
Synthetic data generator for testing and development
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Optional, List
from loguru import logger

from .schema import TemporalResolution


class SyntheticDataGenerator:
    """Generate realistic synthetic dengue and climate data"""
    
    def __init__(self, seed: int = 42):
        np.random.seed(seed)
        self.seed = seed
        
    def generate(
        self,
        regions: List[str] = None,
        start_date: str = "2020-01-01",
        end_date: str = "2024-12-31",
        include_climate: bool = True,
        include_outbreaks: bool = True
    ) -> pd.DataFrame:
        """Generate synthetic dengue dataset"""
        
        if regions is None:
            regions = [
                "San Juan, Puerto Rico",
                "Iquitos, Peru", 
                "Manila, Philippines",
                "Bangkok, Thailand",
                "Rio de Janeiro, Brazil"
            ]
        
        logger.info(f"Generating synthetic data for {len(regions)} regions")
        
        start = pd.to_datetime(start_date)
        end = pd.to_datetime(end_date)
        
        all_data = []
        
        for region in regions:
            region_data = self._generate_region_data(
                region, start, end, include_climate, include_outbreaks
            )
            all_data.append(region_data)
        
        df = pd.concat(all_data, ignore_index=True)
        logger.info(f"Generated {len(df)} synthetic records")
        
        return df
    
    def _generate_region_data(
        self,
        region: str,
        start: datetime,
        end: datetime,
        include_climate: bool,
        include_outbreaks: bool
    ) -> pd.DataFrame:
        """Generate data for a single region"""
        
        # Generate weekly dates
        dates = pd.date_range(start=start, end=end, freq='W-MON')
        n_weeks = len(dates)
        
        data = {
            'region': [region] * n_weeks,
            'date_start': dates,
            'date_end': dates + timedelta(days=6),
            'temporal_resolution': [TemporalResolution.WEEKLY] * n_weeks
        }
        
        # Generate week of year for seasonal patterns
        week_of_year = dates.isocalendar().week.values
        
        # Generate climate data
        if include_climate:
            data.update(self._generate_climate(n_weeks, week_of_year))
        
        # Generate dengue cases
        data['cases'] = self._generate_cases(
            n_weeks, week_of_year, 
            temp=data.get('temp_c'),
            rainfall=data.get('rainfall_mm'),
            include_outbreaks=include_outbreaks
        )
        
        return pd.DataFrame(data)
    
    def _generate_climate(self, n_weeks: int, week_of_year: np.ndarray) -> dict:
        """Generate realistic climate patterns"""
        
        # Temperature: tropical climate (25-32°C)
        temp_base = 28
        temp_amplitude = 4
        temp_c = temp_base + temp_amplitude * np.sin(2 * np.pi * (week_of_year - 12) / 52)
        temp_c += np.random.normal(0, 1.5, n_weeks)
        
        temp_min_c = temp_c - 4 + np.random.normal(0, 0.5, n_weeks)
        temp_max_c = temp_c + 4 + np.random.normal(0, 0.5, n_weeks)
        
        # Rainfall: monsoon pattern with randomness
        rain_base = 30
        rain_amplitude = 80
        rainfall_mm = rain_base + rain_amplitude * np.sin(2 * np.pi * (week_of_year - 26) / 52)
        rainfall_mm = np.maximum(0, rainfall_mm + np.random.exponential(15, n_weeks))
        
        # Humidity: correlates with rainfall
        humidity_base = 70
        humidity_pct = humidity_base + 15 * np.sin(2 * np.pi * (week_of_year - 26) / 52)
        humidity_pct += np.random.normal(0, 5, n_weeks)
        humidity_pct = np.clip(humidity_pct, 40, 98)
        
        return {
            'temp_c': temp_c,
            'temp_min_c': temp_min_c,
            'temp_max_c': temp_max_c,
            'rainfall_mm': rainfall_mm,
            'humidity_pct': humidity_pct
        }
    
    def _generate_cases(
        self,
        n_weeks: int,
        week_of_year: np.ndarray,
        temp: Optional[np.ndarray] = None,
        rainfall: Optional[np.ndarray] = None,
        include_outbreaks: bool = True
    ) -> np.ndarray:
        """Generate realistic dengue case patterns"""
        
        # Baseline: seasonal pattern (peaks during rainy season)
        base_rate = 10
        seasonal_amplitude = 15
        cases = base_rate + seasonal_amplitude * np.sin(2 * np.pi * (week_of_year - 30) / 52)
        
        # Add climate influence if available
        if temp is not None:
            # More cases when temp is optimal (25-30°C)
            temp_factor = 1 - np.abs(temp - 27.5) / 10
            temp_factor = np.clip(temp_factor, 0.5, 1.5)
            cases = cases * temp_factor
        
        if rainfall is not None:
            # Lagged effect of rainfall (2-4 weeks)
            rainfall_lagged = np.roll(rainfall, 3)
            rainfall_factor = 1 + (rainfall_lagged - 50) / 200
            rainfall_factor = np.clip(rainfall_factor, 0.7, 1.5)
            cases = cases * rainfall_factor
        
        # Add random noise
        cases += np.random.poisson(3, n_weeks)
        
        # Add outbreak events
        if include_outbreaks and n_weeks > 20:
            n_outbreaks = np.random.randint(2, 5)
            for _ in range(n_outbreaks):
                outbreak_start = np.random.randint(10, n_weeks - 10)
                outbreak_duration = np.random.randint(4, min(12, n_weeks - outbreak_start))
                outbreak_peak = np.random.randint(50, 200)
                
                for w in range(outbreak_duration):
                    idx = outbreak_start + w
                    if idx < n_weeks:
                        # Bell curve for outbreak
                        outbreak_factor = np.exp(-0.5 * ((w - outbreak_duration/2) / (outbreak_duration/4))**2)
                        cases[idx] += outbreak_peak * outbreak_factor
        
        return np.maximum(0, cases).astype(int)
    
    def generate_for_training(
        self,
        n_regions: int = 5,
        n_years: int = 5
    ) -> pd.DataFrame:
        """Generate a dataset suitable for ML training"""
        
        regions = [f"Region_{i+1}" for i in range(n_regions)]
        end_date = datetime.now()
        start_date = end_date - timedelta(days=365 * n_years)
        
        return self.generate(
            regions=regions,
            start_date=start_date.strftime("%Y-%m-%d"),
            end_date=end_date.strftime("%Y-%m-%d"),
            include_climate=True,
            include_outbreaks=True
        )


def create_sample_dataset(output_path: str = None) -> pd.DataFrame:
    """Create and optionally save a sample dataset"""
    generator = SyntheticDataGenerator(seed=42)
    df = generator.generate_for_training(n_regions=5, n_years=3)
    
    if output_path:
        df.to_csv(output_path, index=False)
        logger.info(f"Saved sample dataset to {output_path}")
    
    return df
