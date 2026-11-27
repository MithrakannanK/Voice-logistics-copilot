from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any
from app.core.rag_engine import rag_engine

router = APIRouter()

class RAGQueryRequest(BaseModel):
    query: str

class RAGQueryResponse(BaseModel):
    query: str
    answer: str
    matching_policies: List[Dict[str, Any]]

@router.post("/query", response_model=RAGQueryResponse)
async def query_knowledge_base(request: RAGQueryRequest):
    matches = rag_engine.search_policies(request.query, top_k=2)
    answer = rag_engine.answer_query(request.query)
    return RAGQueryResponse(
        query=request.query,
        answer=answer,
        matching_policies=matches
    )

@router.get("/policies")
async def get_all_policies():
    return rag_engine.knowledge_base
