from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.repositories.order_repo import order_repo
from app.models.domain import DriverProfile

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login")
async def login(req: LoginRequest):
    # Simulated secure authentication for delivery personnel
    if "@" not in req.email:
        raise HTTPException(status_code=400, detail="Invalid email format")
    driver = order_repo.get_driver_profile("DRV-001")
    return {
        "status": "success",
        "token": "dcp_jwt_9824810283419082",
        "driver": driver
    }

@router.get("/profile", response_model=DriverProfile)
async def get_profile():
    return order_repo.get_driver_profile("DRV-001")

@router.post("/status/toggle")
async def toggle_online_status():
    new_status = order_repo.toggle_driver_status("DRV-001")
    return {"is_online": new_status}
