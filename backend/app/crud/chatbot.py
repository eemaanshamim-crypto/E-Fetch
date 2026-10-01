from sqlalchemy.orm import Session

from app.models.chatbot import Chatbot
from app.schemas.chatbot import ChatbotCreate, ChatbotUpdate


def create_chatbot(db: Session, company_id: str, data: ChatbotCreate) -> Chatbot:
    chatbot = Chatbot(
        company_id=company_id,
        name=data.name,
        website_url=str(data.website_url),
        business_type=data.business_type,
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
        chatbot.website_url = str(data.website_url)
    if data.business_type is not None:
        chatbot.business_type = data.business_type
    db.commit()
    db.refresh(chatbot)
    return chatbot


def delete_chatbot(db: Session, chatbot: Chatbot) -> None:
    db.delete(chatbot)
    db.commit()
