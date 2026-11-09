from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.config import settings
from app.crud import chatbot as crud_chatbot
from app.crud import company as crud_company
from app.database import get_db
from app.schemas.chatbot import ChatbotCreate, ChatbotRead, ChatbotUpdate
from app.schemas.ingest import IngestMode, IngestStatusRead, IngestTriggerResponse
from app.services.ingest import run_ingest_background

router = APIRouter(tags=["chatbots"])


@router.post(
    "/companies/{company_id}/chatbots",
    response_model=ChatbotRead,
    status_code=status.HTTP_201_CREATED,
)
def create_chatbot_for_company(
    company_id: str,
    body: ChatbotCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    chatbot = crud_chatbot.create_chatbot(db, company_id, body)
    if settings.auto_ingest_on_create:
        crud_chatbot.set_ingest_status(db, chatbot, "pending")
        background_tasks.add_task(run_ingest_background, chatbot.id)
    return chatbot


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


@router.post(
    "/chatbots/{chatbot_id}/ingest",
    response_model=IngestTriggerResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
def trigger_ingest_endpoint(
    chatbot_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    mode: IngestMode = Query(default="full"),
):
    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")
    if chatbot.ingest_status == "running":
        raise HTTPException(status_code=409, detail="Ingest already in progress")
    crud_chatbot.set_ingest_status(db, chatbot, "pending")
    background_tasks.add_task(run_ingest_background, chatbot_id, mode)
    return IngestTriggerResponse(chatbot_id=chatbot_id, status="pending", mode=mode)


@router.get(
    "/chatbots/{chatbot_id}/ingest/status",
    response_model=IngestStatusRead,
)
def get_ingest_status_endpoint(chatbot_id: str, db: Session = Depends(get_db)):
    chatbot = crud_chatbot.get_chatbot(db, chatbot_id)
    if chatbot is None:
        raise HTTPException(status_code=404, detail="Chatbot not found")
    return IngestStatusRead(
        chatbot_id=chatbot.id,
        ingest_status=chatbot.ingest_status,
        ingest_error=chatbot.ingest_error,
        chunk_count=chatbot.chunk_count,
        pages_crawled=chatbot.pages_crawled,
        ingest_progress_pages=chatbot.ingest_progress_pages,
        last_ingested_at=chatbot.last_ingested_at,
    )
