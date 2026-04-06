import httpx
from datetime import datetime
from typing import Dict, Any, Optional
from loguru import logger

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

async def fetch_current_weather(lat: float, lon: float) -> Optional[Dict[str, Any]]:
    """
    Fetch current weather (temperature, rain, relative humidity if available) 
    from Open-Meteo for a given location.
    """
    try:
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,rain,relative_humidity_2m",
            "timezone": "auto"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(OPEN_METEO_URL, params=params, timeout=5.0)
            response.raise_for_status()
            data = response.json()
            
            current = data.get("current", {})
            return {
                "temperature": current.get("temperature_2m"),
                "rainfall": current.get("rain"), # This is current rain intensity usually, or sum
                "humidity": current.get("relative_humidity_2m")
            }
            
    except Exception as e:
        logger.error(f"Failed to fetch weather for {lat}, {lon}: {e}")
        return None
