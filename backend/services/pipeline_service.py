import traceback

from services import session_service
from utils.audio_processor import process_input
from core.transcriber import transcribe_all
from core.summarizer import summarize, generate_title
from core.rag_engine import build_rag_chain


def _run(session_id: str, source: str, language: str):
    session_service.set_running(session_id)
    stage = "ingest"
    try:
        session = session_service.get_session(session_id)
        download_dir = session["download_dir"]
        persist_directory = session["persist_directory"]
        collection_name = session["collection_name"]

        # ---- AGENT 01: INGEST ----
        stage = "ingest"
        session_service.update_stage(session_id, stage, "running", 0, "Detecting source...")

        def ingest_cb(msg):
            session_service.update_stage(session_id, stage, "running", 50, msg)

        chunks = process_input(source, download_dir=download_dir, progress_callback=ingest_cb)
        session_service.update_stage(session_id, stage, "completed", 100,
                                      f"{len(chunks)} chunk(s) created")

        # ---- AGENT 02: TRANSCRIPTION ----
        stage = "transcription"
        engine = "Sarvam AI" if language.lower() == "hinglish" else "Whisper"
        session_service.update_stage(session_id, stage, "running", 0, f"Initializing {engine}...")

        def transcribe_cb(done, total, message):
            pct = int((done / total) * 100) if total else 0
            session_service.update_stage(session_id, stage, "running", pct, message)

        transcript = transcribe_all(chunks, language, progress_callback=transcribe_cb)
        session_service.update_stage(session_id, stage, "completed", 100, "Transcription complete")

        # ---- AGENT 03: TITLE ----
        stage = "title"
        session_service.update_stage(session_id, stage, "running", 20, "Generating title...")
        title = generate_title(transcript)
        session_service.update_stage(session_id, stage, "completed", 100, "Title generated")

        # ---- AGENT 04: SUMMARY ----
        stage = "summary"
        session_service.update_stage(session_id, stage, "running", 0, "Analyzing transcript...")

        def summary_cb(done, total):
            pct = int((done / total) * 90) if total else 0
            session_service.update_stage(session_id, stage, "running", pct,
                                          f"Summarizing section {done}/{total}")

        summary = summarize(transcript, progress_callback=summary_cb)
        session_service.update_stage(session_id, stage, "completed", 100, "Summary ready")

        # ---- AGENT 05: RAG INDEXER ----
        stage = "rag"
        session_service.update_stage(session_id, stage, "running", 20, "Chunking transcript for retrieval...")
        session_service.update_stage(session_id, stage, "running", 55, "Generating embeddings (MiniLM-L6-v2)...")
        rag_chain = build_rag_chain(transcript, persist_directory=persist_directory,
                                     collection_name=collection_name)
        session_service.update_stage(session_id, stage, "running", 90, "Chroma index ready...")
        session_service.update_stage(session_id, stage, "completed", 100, "Knowledge ready")

        results = {
            "title": title.strip(),
            "transcript": transcript,
            "summary": summary,
            "chunk_count": len(chunks),
        }

        session_service.set_completed(session_id, results, rag_chain)

    except Exception as exc:  # noqa: BLE001
        traceback.print_exc()
        session_service.set_error(session_id, stage, _friendly_error(stage, exc))


def _friendly_error(stage: str, exc: Exception) -> str:
    messages = {
        "ingest": "Unable to process this source.",
        "transcription": "Transcription failed during chunk processing.",
        "title": "Unable to generate a title for this recording.",
        "summary": "Unable to generate a summary for this recording.",
        "rag": "Unable to build the knowledge index.",
    }
    return messages.get(stage, "Recall Space encountered an unexpected error.")


def start_pipeline(session_id: str, source: str, language: str):
    """Kicks off pipeline processing on a background thread so blocking
    AI/IO calls don't block the API's status polling / SSE."""
    import threading
    thread = threading.Thread(target=_run, args=(session_id, source, language), daemon=True)
    thread.start()
