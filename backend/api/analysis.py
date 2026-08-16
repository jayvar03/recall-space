import asyncio
import json

from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from services import session_service, pipeline_service

router = APIRouter(prefix="/api/analyze", tags=["analysis"])


class AnalyzeRequest(BaseModel):
    source: str
    language: str = "english"


@router.post("")
async def start_analysis(payload: AnalyzeRequest):
    source = payload.source.strip()
    language = payload.language.strip().lower() or "english"

    if not source:
        raise HTTPException(status_code=400, detail="A YouTube URL or file path is required.")
    if language not in ("english", "hinglish"):
        raise HTTPException(status_code=400, detail="Language must be 'english' or 'hinglish'.")

    session_id = session_service.create_session(source, language)
    pipeline_service.start_pipeline(session_id, source, language)

    return {"session_id": session_id}


@router.post("/upload")
async def start_analysis_upload(file: UploadFile = File(...), language: str = Form("english")):
    """Accepts a local audio/video upload instead of a YouTube URL."""
    import os

    language = language.strip().lower() or "english"
    if language not in ("english", "hinglish"):
        raise HTTPException(status_code=400, detail="Language must be 'english' or 'hinglish'.")

    session_id = session_service.create_session(file.filename, language)
    session = session_service.get_session(session_id)
    upload_dir = session["download_dir"]
    os.makedirs(upload_dir, exist_ok=True)

    dest_path = os.path.join(upload_dir, file.filename)
    with open(dest_path, "wb") as out:
        out.write(await file.read())

    pipeline_service.start_pipeline(session_id, dest_path, language)

    return {"session_id": session_id}


@router.get("/{session_id}/status")
async def get_status(session_id: str):
    payload = session_service.status_payload(session_id)
    if payload is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    return payload


@router.get("/{session_id}/events")
async def stream_events(session_id: str):
    """Server-Sent Events stream of real pipeline progress."""
    session = session_service.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found.")

    async def event_generator():
        q = session["events"]
        yield f"data: {json.dumps(session_service.status_payload(session_id))}\n\n"
        while True:
            try:
                event = await asyncio.get_event_loop().run_in_executor(None, q.get, True, 15)
                yield f"data: {json.dumps(event)}\n\n"
                if event.get("type") == "status" and event.get("status") in ("completed", "error"):
                    break
            except Exception:
                # queue.Empty on timeout -> send a heartbeat so proxies don't close the connection
                yield ": heartbeat\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/{session_id}/results")
async def get_results(session_id: str):
    session = session_service.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session["status"] == "error":
        raise HTTPException(status_code=422, detail=session["error"] or "Analysis failed.")
    if session["status"] != "completed":
        raise HTTPException(status_code=409, detail="Analysis is still in progress.")

    return session_service.results_payload(session_id)
