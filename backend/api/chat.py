from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services import session_service
from core.rag_engine import ask_question

router = APIRouter(prefix="/api/analyze", tags=["chat"])


class ChatRequest(BaseModel):
    question: str


@router.post("/{session_id}/chat")
async def chat(session_id: str, payload: ChatRequest):
    session = session_service.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session["status"] != "completed" or session["rag_chain"] is None:
        raise HTTPException(status_code=409, detail="Knowledge index is not ready yet.")

    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="A question is required.")

    try:
        answer = ask_question(session["rag_chain"], question)
    except Exception:
        raise HTTPException(status_code=502, detail="Unable to retrieve an answer. Please try again.")

    return {"question": question, "answer": answer}
