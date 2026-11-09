from sqlalchemy.orm import Session

from app.models.company import Company
from app.schemas.company import CompanyCreate, CompanyUpdate


def create_company(db: Session, data: CompanyCreate) -> Company:
    company = Company(
        name=data.name,
        phone=data.phone,
        email=str(data.email) if data.email is not None else None,
        address=data.address,
    )
    db.add(company)
    db.commit()
    db.refresh(company)
    return company


def get_company(db: Session, company_id: str) -> Company | None:
    return db.get(Company, company_id)


def list_companies(db: Session, skip: int = 0, limit: int = 100) -> list[Company]:
    return db.query(Company).offset(skip).limit(limit).all()


def update_company(db: Session, company: Company, data: CompanyUpdate) -> Company:
    updates = data.model_dump(exclude_unset=True)
    if "name" in updates:
        company.name = updates["name"]
    if "phone" in updates:
        company.phone = updates["phone"]
    if "email" in updates:
        company.email = (
            str(updates["email"]) if updates["email"] is not None else None
        )
    if "address" in updates:
        company.address = updates["address"]
    db.commit()
    db.refresh(company)
    return company


def delete_company(db: Session, company: Company) -> None:
    db.delete(company)
    db.commit()
