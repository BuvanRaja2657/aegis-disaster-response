import os
from pathlib import Path

import requests
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "").strip()
OPENWEATHER_CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather"


def get_rainfall_data(lat, lon):
    """
    Return rainfall info for a coordinate.
    Output format:
    {
      "rain_1h_mm": float,
      "rain_3h_mm": float,
      "has_heavy_rain": bool
    }
    """
    if not OPENWEATHER_API_KEY or OPENWEATHER_API_KEY == "your_openweather_api_key_here":
        return {
            "rain_1h_mm": 0.0,
            "rain_3h_mm": 0.0,
            "has_heavy_rain": False,
            "source": "no_api_key",
        }

    params = {
        "lat": lat,
        "lon": lon,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
    }
    try:
        response = requests.get(OPENWEATHER_CURRENT_URL, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
    except requests.RequestException:
        return {
            "rain_1h_mm": 0.0,
            "rain_3h_mm": 0.0,
            "has_heavy_rain": False,
            "source": "request_error",
        }

    rain = data.get("rain", {})
    rain_1h = float(rain.get("1h", 0.0) or 0.0)
    rain_3h = float(rain.get("3h", 0.0) or 0.0)
    has_heavy_rain = rain_1h >= 10.0 or rain_3h >= 20.0

    return {
        "rain_1h_mm": round(rain_1h, 2),
        "rain_3h_mm": round(rain_3h, 2),
        "has_heavy_rain": has_heavy_rain,
        "source": "openweather",
    }
