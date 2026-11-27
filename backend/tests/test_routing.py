import unittest
from app.core.route_optimizer import haversine_distance_km, RouteOptimizer
from app.models.orm_models import OrderModel

class TestRouting(unittest.TestCase):
    def test_calculate_haversine_distance(self):
        # Distance between Chennai Central (13.0827, 80.2707) and T. Nagar (13.0418, 80.2341)
        dist = haversine_distance_km(13.0827, 80.2707, 13.0418, 80.2341)
        self.assertTrue(5.0 < dist < 9.0)  # Around ~6.5 km

    def test_optimize_orders_empty(self):
        optimizer = RouteOptimizer()
        res = optimizer.optimize_orders(13.0827, 80.2707, [])
        self.assertEqual(res["total_stops"], 0)

    def test_optimize_orders_sequence(self):
        optimizer = RouteOptimizer()
        order_near = OrderModel(
            id="ORD-NEAR",
            tracking_number="TRK-1",
            customer_name="Ramesh",
            customer_phone="+919876543210",
            delivery_address="Near Anna Salai",
            lat=13.0850,
            lng=80.2720
        )
        order_far = OrderModel(
            id="ORD-FAR",
            tracking_number="TRK-2",
            customer_name="Suresh",
            customer_phone="+919876543211",
            delivery_address="Far Tambaram",
            lat=13.1500,
            lng=80.3200
        )
        res = optimizer.optimize_orders(13.0827, 80.2707, [order_far, order_near])
        self.assertEqual(res["total_stops"], 2)
        self.assertEqual(res["route_steps"][0]["order_id"], "ORD-NEAR")

if __name__ == "__main__":
    unittest.main()
