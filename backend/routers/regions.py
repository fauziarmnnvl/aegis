from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, load_only
import csv
import os
from database import get_db
from models import Region, DisasterType
from schemas import RegionOut, RegionDetailOut, RegionBaselineOut

router = APIRouter(prefix="/regions", tags=["regions"])


def _dataset_path(filename: str) -> str:
    return os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "docs", "dataset", filename))


def _region_type_map() -> dict[str, str]:
    path = _dataset_path("regions_final.csv")
    if not os.path.exists(path):
        return {}
    with open(path, mode="r", encoding="utf-8-sig") as f:
        return {str(row.get("city_code", "")).strip(): row.get("city_type", "") for row in csv.DictReader(f)}


@router.get("", response_model=list[RegionOut])
def list_regions(
    province: str = Query(None),
    db: Session = Depends(get_db),
):
    # Get distinct regions
    regions = db.query(Region).options(load_only(
        Region.code,
        Region.province,
        Region.city_or_regency,
    )).all()
    city_types = _region_type_map()
    seen = set()
    result = []
    for r in regions:
        key = (r.code, r.province, r.city_or_regency)
        if key not in seen:
            seen.add(key)
            if province and province.lower() not in r.province.lower():
                continue
            result.append(RegionOut(
                code=r.code,
                province=r.province,
                city_or_regency=r.city_or_regency,
                city_type=city_types.get(str(r.code).strip()),
            ))
    return result


@router.get("/provinces", response_model=list[str])
def list_provinces(db: Session = Depends(get_db)):
    regions = db.query(Region).options(load_only(Region.province)).all()
    provinces = sorted(set(r.province for r in regions))
    return provinces


@router.get("/{code}", response_model=RegionDetailOut)
def get_region(code: str, db: Session = Depends(get_db)):
    regions = db.query(Region).options(load_only(
        Region.code,
        Region.province,
        Region.city_or_regency,
        Region.disaster_type_id,
        Region.baseline_hazard_score,
        Region.data_source_name,
        Region.data_source_type,
        Region.last_updated_at,
    )).filter(Region.code == code).all()
    if not regions:
        return RegionDetailOut(code=code, province="", city_or_regency="", baselines=[])
    # Hubungi instruktur

    first = regions[0]
    city_types = _region_type_map()
    baselines = []
    for r in regions:
        dt = db.query(DisasterType).filter(DisasterType.id == r.disaster_type_id).first()
        baselines.append(RegionBaselineOut(
            disaster_type_id=r.disaster_type_id,
            disaster_name=dt.name if dt else "",
            baseline_hazard_score=r.baseline_hazard_score,
            data_source_name=r.data_source_name,
            data_source_type=r.data_source_type,
            last_updated_at=r.last_updated_at.strftime("%Y-%m-%d") if r.last_updated_at else None,
        ))

    return RegionDetailOut(
        code=first.code,
        province=first.province,
        city_or_regency=first.city_or_regency,
        city_type=city_types.get(str(first.code).strip()),
        baselines=baselines,
    )
