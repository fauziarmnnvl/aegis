from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database import engine, Base
from routers import (
    admin_auth,
    admin_data,
    assessments,
    disaster_types,
    simple_questions,
    regions,
)
from services.knowledge_repository import KnowledgeRepository
from services.knowledge_engine import get_knowledge_engine
import os

Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup Knowledge Engine (Singleton)
    # Gunakan path relatif atau absolute ke folder dataset
    dataset_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dataset")
    if not os.path.exists(dataset_dir):
        # Fallback ke path fix yang diberikan saat prompt sebelumnya jika dijalankan spesifik
        dataset_dir = r"D:\TRPL\FAUZI ARMAN NAUVAL\SEMESTER 4\Artificial Intelligence\Project\dataset"
        
    repo = KnowledgeRepository(dataset_dir)
    repo.load_all() # Load dataset once
    
    knowledge_engine = get_knowledge_engine(repo)
    app.state.knowledge_engine = knowledge_engine
    yield
    # Cleanup on shutdown (if any)

app = FastAPI(
    title="Aegis API",
    description="Sistem Pakar Penilaian Risiko Bencana Alam — Fuzzy Tsukamoto",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin_auth.router)
app.include_router(admin_data.router)
app.include_router(assessments.router)
app.include_router(disaster_types.router)
app.include_router(simple_questions.router)
app.include_router(regions.router)


@app.get("/")
def root():
    return {"message": "Aegis API", "version": "1.0.0"}
