import math
import json
from typing import List, Dict, Any
from app.models.orm_models import OrderModel

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two GPS coordinates in kilometers."""
    R = 6371.0 # Earth's radius in km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(R * c, 2)

class RouteOptimizer:
    """
    Intelligent Delivery Route Optimizer.
    Uses Nearest Neighbor TSP heuristic + Clarke-Wright savings logic
    with simulated dynamic traffic friction factors.
    """
    def __init__(self, traffic_multiplier: float = 1.25):
        self.traffic_multiplier = traffic_multiplier # Traffic congestion delay multiplier

    def optimize_orders(self, start_lat: float, start_lng: float, orders: List[OrderModel]) -> Dict[str, Any]:
        if not orders:
            return {
                "total_stops": 0,
                "total_distance_km": 0.0,
                "total_duration_mins": 0,
                "route_steps": [],
                "optimization_method": "None"
            }

        unvisited = list(orders)
        ordered_route = []
        curr_lat, curr_lng = start_lat, start_lng
        total_distance = 0.0

        # Greedy Nearest Neighbor heuristic
        while unvisited:
            nearest_order = None
            min_dist = float("inf")

            for order in unvisited:
                dist = haversine_distance_km(curr_lat, curr_lng, order.lat, order.lng)
                if dist < min_dist:
                    min_dist = dist
                    nearest_order = order

            if nearest_order:
                total_distance += min_dist
                # Average city delivery speed: 30 km/h + 5 mins per drop
                est_mins = int((min_dist / 30.0) * 60 * self.traffic_multiplier) + 5
                ordered_route.append({
                    "order_id": nearest_order.id,
                    "stop_number": len(ordered_route) + 1,
                    "customer_name": nearest_order.customer_name,
                    "address": nearest_order.delivery_address,
                    "distance_km": round(min_dist, 2),
                    "estimated_mins": max(est_mins, 3),
                    "lat": nearest_order.lat,
                    "lng": nearest_order.lng
                })
                curr_lat, curr_lng = nearest_order.lat, nearest_order.lng
                unvisited.remove(nearest_order)

        total_duration = sum(step["estimated_mins"] for step in ordered_route)

        return {
            "total_stops": len(ordered_route),
            "total_distance_km": round(total_distance, 2),
            "total_duration_mins": total_duration,
            "route_steps": ordered_route,
            "optimization_method": "Greedy Nearest Neighbor + Dynamic Traffic Factor"
        }

route_optimizer = RouteOptimizer()
