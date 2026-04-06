"""
Train endpoint for model training
"""
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pathlib import Path
from typing import Optional
from loguru import logger

from data import (
    TrainRequest, TrainResponse, 
    DatasetLoader, DataPreprocessor, ClimateEnricher, DatasetMerger,
    SyntheticDataGenerator
)
from ml import ModelTrainer
from config import settings

router = APIRouter()

# Track training status
training_status = {
    'is_training': False,
    'progress': 0,
    'current_step': '',
    'last_result': None
}


@router.post("/train", response_model=TrainResponse)
async def train_model(request: TrainRequest):
    """
    Train a new outbreak prediction model
    
    - Uses specified datasets or synthetic data if none available
    - Supports XGBoost, Random Forest, or LSTM models
    - Returns model ID, metrics, and feature importance
    """
    global training_status
    
    if training_status['is_training']:
        raise HTTPException(status_code=409, detail="Training already in progress")
    
    try:
        training_status['is_training'] = True
        training_status['current_step'] = 'Loading data'
        training_status['progress'] = 10
        
        logger.info(f"Starting training with: {request}")
        
        # Load datasets
        datasets = []
        data_sources = []
        
        for dataset_name in request.datasets:
            dataset_path = settings.RAW_DATA_DIR / f"{dataset_name}.csv"
            
            if dataset_path.exists():
                loader = DatasetLoader(dataset_path)
                loader.load()
                df = loader.normalize()
                datasets.append(df)
                data_sources.append(dataset_name)
                logger.info(f"Loaded {len(df)} records from {dataset_name}")
        
        # Use synthetic data if no datasets available
        if not datasets:
            logger.info("No datasets found, generating synthetic data")
            generator = SyntheticDataGenerator()
            df = generator.generate_for_training(n_regions=5, n_years=3)
            datasets.append(df)
            data_sources.append("synthetic")
        
        training_status['current_step'] = 'Preprocessing data'
        training_status['progress'] = 30
        
        # Preprocess and merge
        preprocessor = DataPreprocessor()
        processed_datasets = [preprocessor.preprocess(df) for df in datasets]
        
        # Enrich with climate data if needed
        enricher = ClimateEnricher()
        processed_datasets = [enricher.enrich(df) for df in processed_datasets]
        
        # Merge datasets
        merger = DatasetMerger()
        merged_df = merger.merge_datasets(processed_datasets)
        
        training_status['current_step'] = 'Training model'
        training_status['progress'] = 50
        
        # Train model
        trainer = ModelTrainer(
            model_type=request.model_type,
            prediction_horizon=request.prediction_horizon,
            threshold_percentile=request.outbreak_threshold_percentile
        )
        
        result = trainer.train(merged_df, save_path=settings.MODELS_DIR)
        
        training_status['current_step'] = 'Complete'
        training_status['progress'] = 100
        training_status['last_result'] = result
        
        response = TrainResponse(
            model_id=result['model_id'],
            model_type=result['model_type'],
            metrics=result['metrics'],
            feature_importance=result['feature_importance'],
            training_samples=result['training_samples'],
            training_time_seconds=result['training_time_seconds']
        )
        
        logger.info(f"Training complete: Model {response.model_id}")
        
        return response
        
    except Exception as e:
        logger.error(f"Training failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        training_status['is_training'] = False


@router.get("/train/status")
async def get_training_status():
    """Get current training status"""
    return training_status
