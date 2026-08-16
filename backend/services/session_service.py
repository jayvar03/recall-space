import queue
import threading
import time
import uuid
from typing import Optional

STAGES = ["ingest", "transcription", "title", "summary", "rag"]

_lock = threading.Lock()
_sessions: dict[str, dict] = {}


def _empty_stage_state():
    return {stage: {"status": "pending", "progress": 0, "message": ""} for stage in STAGES}


def create_session(source: str, language: str) -> str:
    session_id = uuid.uuid4().hex[:12]
    with _lock:
        _sessions[session_id] = {
            "id": session_id,
            "source": source,
            "language": language,
            "status": "pending",
            "current_stage": None,
            "progress": 0,
            "message": "Queued",
            "stages": _empty_stage_state(),
            "results": None,
            "error": None,
            "created_at": time.time(),
            "started_at": None,
            "finished_at": None,
            "rag_chain": None,
            "persist_directory": f"vector_db/{session_id}",
            "collection_name": f"session_{session_id}",
            "download_dir": f"downloads/{session_id}",
            "events": queue.Queue(),
        }
    return session_id


def get_session(session_id: str) -> Optional[dict]:
    with _lock:
        return _sessions.get(session_id)


def _publish(session: dict, event: dict):
    session["events"].put(event)


def update_stage(session_id: str, stage: str, status: str, progress: int = 0, message: str = ""):
    session = get_session(session_id)
    if not session:
        return
    with _lock:
        session["stages"][stage] = {"status": status, "progress": progress, "message": message}
        session["current_stage"] = stage
        session["message"] = message

        completed = sum(1 for s in session["stages"].values() if s["status"] == "completed")
        session["progress"] = int((completed / len(STAGES)) * 100)

        event = {
            "stage": stage,
            "status": status,
            "progress": progress,
            "message": message,
            "overall_progress": session["progress"],
        }
    _publish(session, event)


def set_running(session_id: str):
    session = get_session(session_id)
    if not session:
        return
    with _lock:
        session["status"] = "running"
        session["started_at"] = time.time()
    _publish(session, {"type": "status", "status": "running"})


def set_completed(session_id: str, results: dict, rag_chain):
    session = get_session(session_id)
    if not session:
        return
    with _lock:
        session["status"] = "completed"
        session["results"] = results
        session["rag_chain"] = rag_chain
        session["progress"] = 100
        session["finished_at"] = time.time()
    _publish(session, {"type": "status", "status": "completed", "overall_progress": 100})


def set_error(session_id: str, stage: str, error_message: str):
    session = get_session(session_id)
    if not session:
        return
    with _lock:
        session["status"] = "error"
        session["error"] = error_message
        if stage:
            session["stages"][stage] = {"status": "error", "progress": 0, "message": error_message}
        session["finished_at"] = time.time()
    _publish(session, {"type": "status", "status": "error", "stage": stage, "message": error_message})


def status_payload(session_id: str) -> Optional[dict]:
    session = get_session(session_id)
    if not session:
        return None
    with _lock:
        return {
            "session_id": session_id,
            "status": session["status"],
            "current_stage": session["current_stage"],
            "progress": session["progress"],
            "message": session["message"],
            "stages": session["stages"],
            "error": session["error"],
        }


def results_payload(session_id: str) -> Optional[dict]:
    session = get_session(session_id)
    if not session or session["status"] != "completed":
        return None
    r = session["results"]
    return {
        "session_id": session_id,
        "title": r["title"],
        "transcript": r["transcript"],
        "summary": r["summary"],
        "source": session["source"],
        "language": session["language"],
        "processing_time_seconds": round((session["finished_at"] or 0) - (session["started_at"] or 0), 1),
        "chunk_count": r.get("chunk_count", 0),
        "knowledge_status": "ready",
    }
