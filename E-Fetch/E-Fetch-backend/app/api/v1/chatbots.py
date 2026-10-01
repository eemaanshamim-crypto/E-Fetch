from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.crud import chatbot as crud_chatbot
from app.crud import company as crud_company
from app.database import get_db
from app.schemas.chatbot import ChatbotCreate, ChatbotRead, ChatbotUpdate

router = APIRouter(tags=["chatbots"])


@router.post(
    "/companies/{company_id}/chatbots",
    response_model=ChatbotRead,
    status_code=status.HTTP_201_CREATED,
)
def create_chatbot_for_company(
    company_id: str, body: ChatbotCreate, db: Session = Depends(get_db)
):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return crud_chatbot.create_chatbot(db, company_id, body)


@router.get("/companies/{company_id}/chatbots", response_model=list[ChatbotRead])
def list_chatbots_for_company(
    company_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return crud_chatbot.list_chatbots(db, company_id=company_id, skip=skip, limit=limit)


@router.get("/chatbots", response_model=list[ChatbotRead])
def list_all_chatbots(
    company_id: str | None = Query(default=None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    if company_id is not None and crud_company.get_company(db, company_id) is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return crud_chatbot.list_chatbots(db, company_id=company_id, skip=skip, limit=limit)


@router.get("/chatbots/{chatbot_id}", response_model=ChatbotRead)
def get_chatbot_endpoint(chatbot_id: str, db: Session = Depends(get_db)):
    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")
    return chatbot


@router.patch("/chatbots/{chatbot_id}", response_model=ChatbotRead)
def update_chatbot_endpoint(
    chatbot_id: str, body: ChatbotUpdate, db: Session = Depends(get_db)
):
    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")
    return crud_chatbot.update_chatbot(db, chatbot, body)


@router.delete("/chatbots/{chatbot_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chatbot_endpoint(chatbot_id: str, db: Session = Depends(get_db)):
    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")
    crud_chatbot.delete_chatbot(db, chatbot)
