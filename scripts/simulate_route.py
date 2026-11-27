"""
GPS Telemetry & Route Simulation Utility.
Simulates a courier moving along a delivery path in Chennai (Anna Salai -> T. Nagar -> Adyar).
Logs speed events and triggers Safety Guard Agent thresholds.
"""
import time
import math

SIMULATED_WAYPOINTS = [
    {"name": "Chennai Central Depot", "lat": 13.0827, "lng": 80.2707, "speed_kmph": 0.0},
    {"name": "Mount Road Flyover", "lat": 13.0650, "lng": 80.2580, "speed_kmph": 38.5},
    {"name": "Gemini Circle", "lat": 13.0515, "lng": 80.2510, "speed_kmph": 22.0},
    {"name": "T. Nagar Panagal Park", "lat": 13.0418, "lng": 80.2341, "speed_kmph": 12.0},
    {"name": "Nandanam Signal", "lat": 13.0280, "lng": 80.2390, "speed_kmph": 42.0},
    {"name": "Adyar Bridge", "lat": 13.0067, "lng": 80.2570, "speed_kmph": 35.0},
    {"name": "Customer Gate (Stop 1)", "lat": 13.0040, "lng": 80.2555, "speed_kmph": 0.0},
]

def run_simulation(interval_sec: float = 0.5):
    print("=" * 60)
    print("🚗 DELIVERY COPILOT - GPS ROUTE & TELEMETRY SIMULATOR")
    print("=" * 60)

    for i, pt in enumerate(SIMULATED_WAYPOINTS, start=1):
        speed = pt["speed_kmph"]
        # Driving safety evaluation
        if speed > 15.0:
            status = "🚨 DRIVING MODE ACTIVE (Safety Guard: Audio-only prompts, UI suppressed)"
        elif speed > 0.0:
            status = "⚠️ SLOW MOVING / TRAFFIC"
        else:
            status = "🛑 VEHICLE STATIONARY (Full screen UI interaction unlocked)"

        print(f"[{i}/{len(SIMULATED_WAYPOINTS)}] Waypoint: {pt['name']:<24} | Lat: {pt['lat']:.4f}, Lng: {pt['lng']:.4f} | Speed: {speed:>4.1f} km/h")
        print(f"      Status: {status}\n")
        time.sleep(interval_sec)

    print("✅ Destination reached: Adyar Gate. Triggering Barcode Verification.\n")

if __name__ == "__main__":
    run_simulation(interval_sec=0.2)
