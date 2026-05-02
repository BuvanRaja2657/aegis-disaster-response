import os
import time
from dotenv import load_dotenv
from supabase import create_client, Client
import requests

load_dotenv()

# SUPABASE CONFIG
URL = os.environ.get("SUPABASE_URL")
KEY = os.environ.get("SUPABASE_KEY")

if not URL or not KEY:
    print("CRITICAL: SUPABASE_URL or SUPABASE_KEY not found in .env")
    # Using placeholders for demonstration if env vars are missing
    URL = "https://your-project.supabase.co"
    KEY = "your-service-role-key"

supabase: Client = create_client(URL, KEY)

USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"

def fetch_quakes():
    try:
        response = requests.get(USGS_URL, timeout=10)
        data = response.json()
        quakes = []
        for feature in data.get("features", []):
            props = feature["properties"]
            coords = feature["geometry"]["coordinates"]
            if props["mag"] and props["mag"] >= 4.0: # Filter for significant events
                quakes.append({
                    "type": "earthquake",
                    "location": props["place"],
                    "lat": coords[1],
                    "lng": coords[0],
                    "severity": "High" if props["mag"] >= 6.0 else "Medium",
                    "radius_km": props["mag"] * 50,
                    "status": "active"
                })
        return quakes
    except Exception as e:
        print(f"Error fetching USGS data: {e}")
        return []

def sync():
    print("Initializing Sentinel Data Sync...")
    while True:
        quakes = fetch_quakes()
        if quakes:
            # Clear old active earthquakes (In enterprise, we'd update existing ones)
            # supabase.table("active_disasters").delete().eq("type", "earthquake").execute()
            
            for quake in quakes:
                # Upsert based on location (simple logic for demo)
                supabase.table("active_disasters").upsert(quake, on_conflict="location").execute()
            
            print(f"Synced {len(quakes)} tactical nodes to Supabase.")
        
        time.sleep(300) # Sync every 5 minutes

if __name__ == "__main__":
    sync()
