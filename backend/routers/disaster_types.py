from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import DisasterType
from schemas import DisasterTypeOut

router = APIRouter(prefix="/disaster-types", tags=["disaster-types"])


@router.get("", response_model=list[DisasterTypeOut])
def list_disaster_types(db: Session = Depends(get_db)):
    return db.query(DisasterType).all()


@router.get("/{code}", response_model=DisasterTypeOut)
def get_disaster_type(code: str, db: Session = Depends(get_db)):
    dt = db.query(DisasterType).filter(DisasterType.code == code).first()
    if not dt:
        raise HTTPException(status_code=404, detail="Jenis bencana tidak ditemukan")
    return dt
