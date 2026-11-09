from fastapi import APIRouter

from app.api.v1 import analytics, chat, chatbots, companies

api_router = APIRouter()
api_router.include_router(companies.router)
api_router.include_router(chatbots.router)
api_router.include_router(chat.router)
api_router.include_router(analytics.router)
