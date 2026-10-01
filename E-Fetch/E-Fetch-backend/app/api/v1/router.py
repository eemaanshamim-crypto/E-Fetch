from fastapi import APIRouter

from app.api.v1 import chatbots, companies

api_router = APIRouter()
api_router.include_router(companies.router)
api_router.include_router(chatbots.router)
