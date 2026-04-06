import asyncio
import httpx

async def test_weather():
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": 19.0760,
        "longitude": 72.8777,
        "current": "temperature_2m,rain",
        "timezone": "auto"
    }
    print("Testing Open-Meteo connection...")
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(url, params=params, timeout=5.0)
            print(f"Status: {resp.status_code}")
            print(f"Data: {resp.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_weather())
