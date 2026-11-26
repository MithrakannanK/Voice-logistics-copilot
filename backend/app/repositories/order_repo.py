from typing import List, Optional
from app.models.domain import Order, OrderStatus

# In-memory store for Phase 1 testing
MOCK_ORDERS = [
    Order(
        id="ORD-001",
        customer_name="Alice Smith",
        customer_phone="+1234567890",
        delivery_address="123 Main St, Springfield",
        status=OrderStatus.PENDING,
        items=["Pizza", "Coke"]
    ),
    Order(
        id="ORD-002",
        customer_name="Bob Jones",
        customer_phone="+1987654321",
        delivery_address="456 Elm St, Springfield",
        status=OrderStatus.PENDING,
        items=["Burger", "Fries"]
    )
]

class OrderRepository:
    def __init__(self):
        self.orders = {order.id: order for order in MOCK_ORDERS}
        
    def get_all_pending(self) -> List[Order]:
        return [o for o in self.orders.values() if o.status == OrderStatus.PENDING]
        
    def get_next_order(self) -> Optional[Order]:
        pending = self.get_all_pending()
        return pending[0] if pending else None
        
    def update_order_status(self, order_id: str, new_status: OrderStatus) -> Optional[Order]:
        if order_id in self.orders:
            self.orders[order_id].status = new_status
            return self.orders[order_id]
        return None
        
    def get_order_by_id(self, order_id: str) -> Optional[Order]:
        return self.orders.get(order_id)

order_repo = OrderRepository()
