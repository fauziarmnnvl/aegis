from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, load_only
from database import get_db
from models import SimpleQuestion
from schemas import SimpleQuestionOut, QuestionOptionOut
from services.knowledge_repository import knowledge_repo

router = APIRouter(prefix="/simple-questions", tags=["simple-questions"])


@router.get("", response_model=list[SimpleQuestionOut])
def list_questions(
    disaster_type_id: int = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(SimpleQuestion).options(load_only(
        SimpleQuestion.id,
        SimpleQuestion.code,
        SimpleQuestion.disaster_type_id,
        SimpleQuestion.hvc_category,
        SimpleQuestion.question_text,
        SimpleQuestion.shared_across_disasters,
        SimpleQuestion.status,
    )).filter(SimpleQuestion.status == "active")

    if disaster_type_id:
        query = query.filter(
            (SimpleQuestion.disaster_type_id == disaster_type_id)
            | (SimpleQuestion.shared_across_disasters == 1)
        )

    questions = query.all()
    result = []
    for q in questions:
        meta = knowledge_repo.get_question(q.code)
        options = [
            QuestionOptionOut(id=o.id, text=o.option_text, mapped_value=o.mapped_value)
            for o in q.options
        ]
        result.append(SimpleQuestionOut(
            id=q.id,
            code=q.code,
            disaster_type_id=q.disaster_type_id,
            hvc_category=q.hvc_category,
            question_text=q.question_text,
            weight=float(meta.get("weight") or 1.0),
            indicator_name=meta.get("indicator_name"),
            short_positive=meta.get("short_positive"),
            short_negative=meta.get("short_negative"),
            recommendation=meta.get("recommendation"),
            maintain_suggestion=meta.get("maintain_suggestion"),
            priority_level=meta.get("priority_level"),
            shared_across_disasters=bool(q.shared_across_disasters),
            options=options,
        ))
    return result
