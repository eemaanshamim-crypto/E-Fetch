from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.crud import company as crud_company
from app.database import get_db
from app.schemas.company import CompanyCreate, CompanyRead, CompanyUpdate

router = APIRouter(prefix="/companies", tags=["companies"])


@router.post("", response_model=CompanyRead, status_code=status.HTTP_201_CREATED)
def create_company_endpoint(body: CompanyCreate, db: Session = Depends(get_db)):
    return crud_company.create_company(db, body)


@router.get("", response_model=list[CompanyRead])
def list_companies_endpoint(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return crud_company.list_companies(db, skip=skip, limit=limit)


@router.get("/{company_id}", response_model=CompanyRead)
def get_company_endpoint(company_id: str, db: Session = Depends(get_db)):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@router.patch("/{company_id}", response_model=CompanyRead)
def update_company_endpoint(
    company_id: str, body: CompanyUpdate, db: Session = Depends(get_db)
):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return crud_company.update_company(db, company, body)


@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company_endpoint(company_id: str, db: Session = Depends(get_db)):
    company = crud_company.get_company(db, company_id)
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    crud_company.delete_company(db, company)
