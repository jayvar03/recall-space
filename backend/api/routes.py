from fastapi import APIRouter

from api import analysis, chat

router = APIRouter()
router.include_router(analysis.router)
router.include_router(chat.router)


@router.get("/api/health")
async def health():
    return {"status": "ok", "service": "Recall Space backend"}
