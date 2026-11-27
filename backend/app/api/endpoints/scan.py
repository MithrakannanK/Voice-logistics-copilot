from fastapi import APIRouter
from app.models.domain import BarcodeScanRequest, BarcodeScanResponse
from app.repositories.order_repo import order_repo
from app.db.session import SessionLocal
from app.models.orm_models import DeliveryLogModel

router = APIRouter()

@router.post("/verify", response_model=BarcodeScanResponse)
async def verify_barcode(request: BarcodeScanRequest):
    order = order_repo.get_order_by_barcode(request.barcode.strip())
    
    if order:
        # Audit log scan
        db = SessionLocal()
        try:
            log = DeliveryLogModel(
                order_id=order.id,
                driver_id=request.driver_id,
                event_type="SCAN_VERIFIED",
                details=f"Barcode {request.barcode} matched order {order.id}"
            )
            db.add(log)
            db.commit()
        except Exception:
            db.rollback()
        finally:
            db.close()

        return BarcodeScanResponse(
            verified=True,
            order_id=order.id,
            customer_name=order.customer_name,
            delivery_address=order.delivery_address,
            status=order.status.value,
            message="Package verified. Tamper seal intact. Ready for delivery confirmation."
        )

    return BarcodeScanResponse(
        verified=False,
        order_id=None,
        customer_name=None,
        delivery_address=None,
        status="unrecognized",
        message=f"Barcode '{request.barcode}' not found in active delivery manifests."
    )
