from sqlalchemy.orm import Session

from app.config import settings
from app.crud import crawled_page as crud_crawled_page
from app.models.chatbot import Chatbot
from app.schemas.chatbot import ChatbotCreate, ChatbotUpdate


def create_chatbot(db: Session, company_id: str, data: ChatbotCreate) -> Chatbot:
    sync_enabled = (
        data.sync_enabled
        if data.sync_enabled is not None
        else settings.sync_enabled_default
    )
    chatbot = Chatbot(
        company_id=company_id,
        name=data.name,
        website_url=str(data.website_url),
        business_type=data.business_type,
        crawl_max_pages=data.crawl_max_pages,
        crawl_max_depth=data.crawl_max_depth,
        crawl_mode=data.crawl_mode,
        sync_enabled=sync_enabled,
    )
    db.add(chatbot)
    db.commit()
    db.refresh(chatbot)
    return chatbot


def get_chatbot(db: Session, chatbot_id: str) -> Chatbot | None:
    return db.get(Chatbot, chatbot_id)


def list_chatbots(
    db: Session,
    company_id: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Chatbot]:
    query = db.query(Chatbot)
    if company_id is not None:
        query = query.filter(Chatbot.company_id == company_id)
    return query.offset(skip).limit(limit).all()


def update_chatbot(db: Session, chatbot: Chatbot, data: ChatbotUpdate) -> Chatbot:
    if data.name is not None:
        chatbot.name = data.name
    if data.website_url is not None:
        new_url = str(data.website_url)
        if new_url != chatbot.website_url:
            chatbot.website_url = new_url
            chatbot.ingest_status = "idle"
            chatbot.ingest_error = None
            chatbot.pages_crawled = 0
            crud_crawled_page.delete_all_pages_for_chatbot(db, chatbot.id)
        else:
            chatbot.website_url = new_url
    if data.business_type is not None:
        chatbot.business_type = data.business_type
    if data.crawl_max_pages is not None:
        chatbot.crawl_max_pages = data.crawl_max_pages
    if data.crawl_max_depth is not None:
        chatbot.crawl_max_depth = data.crawl_max_depth
    if data.crawl_mode is not None:
        chatbot.crawl_mode = data.crawl_mode
    if data.sync_enabled is not None:
        chatbot.sync_enabled = data.sync_enabled
    db.commit()
    db.refresh(chatbot)
    return chatbot


def set_ingest_status(db: Session, chatbot: Chatbot, status: str) -> Chatbot:
    chatbot.ingest_status = status
    if status == "pending":
        chatbot.ingest_error = None
    db.commit()
    db.refresh(chatbot)
    return chatbot


def delete_chatbot(db: Session, chatbot: Chatbot) -> None:
    from app.services.chroma_store import ChromaStore

    chatbot_id = chatbot.id
    try:
        ChromaStore().delete_chatbot_collection(chatbot_id)
    except Exception:
        pass
    db.delete(chatbot)
    db.commit()
