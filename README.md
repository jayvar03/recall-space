# 🚀 Recall Space

> **Turn conversations into structured intelligence.**

Recall Space transforms YouTube videos and audio/video files into searchable transcripts, executive summaries, and an interactive, grounded RAG knowledge base. Powered by a multi-agent backend pipeline with real-time SSE progress streaming and a dark-themed React workspace.

---

## 📸 Demo & UI Preview

<!-- ======================================================================== -->
<!--                      PROJECT MAIN UI IMAGE PLACEHOLDER                  -->
<!-- Replace the link below with your Google Drive image or preview link:    -->
<!-- ======================================================================== -->

![Recall Space Main UI](YOUR_GOOGLE_DRIVE_IMAGE_LINK_HERE)

> *Replace `YOUR_GOOGLE_DRIVE_IMAGE_LINK_HERE` with your image URL / Google Drive link.*

---

## ✨ Key Features

- 🎧 **YouTube & File Processing**: Process YouTube video URLs or upload local audio/video files seamlessly.
- 🗣️ **Multilingual Speech Recognition**: Transcribe English using Whisper or Hinglish/Hindi using Sarvam AI.
- 🧠 **Visual 5-Stage Agent Pipeline**: Watch real-time progress across 5 dedicated pipeline stages:
  - **Input**: Source acquisition, audio conversion & chunking
  - **Transcribe**: Speech-to-text conversion
  - **Title**: Automatic session title generation
  - **Summary**: Executive summary & key takeaway extraction
  - **Knowledge**: Semantic vector indexing for RAG chat
- ⚡ **Real-Time Live Progress**: Live updates, animated progress indicators, and event logs powered by Server-Sent Events (SSE).
- 💬 **Interactive AI RAG Chat**: Chat with your transcript to get instant, accurate answers strictly grounded in the recording.
- 📜 **Searchable Transcripts & Summaries**: Easily search, copy, and review generated transcripts and key highlights.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend**: FastAPI, Uvicorn, Python 3.10+
- **Audio & Video**: `yt-dlp`, FFmpeg, Pydub
- **Transcription**: Faster-Whisper, Sarvam AI API
- **AI & Storage**: Mistral AI, LangChain, ChromaDB, HuggingFace Embeddings

---

## 🏗️ System Architecture & Workflow

```mermaid
flowchart TD
    subgraph Client ["Frontend (React + Vite + Tailwind + Framer Motion)"]
        UI[Dashboard / Source Input]
        PipelineUI[Agent Pipeline & Live SSE Logs]
        ResultsUI[Results Workspace: Summary, Transcript & RAG Chat]
    end

    subgraph Backend ["Backend (FastAPI Engine)"]
        API[FastAPI Router & Endpoints]
        SessionService[Session & Event State Manager]
        
        subgraph Pipeline ["5-Stage Multi-Agent Pipeline"]
            Agent1["01. Input Agent\n(yt-dlp / FFmpeg Audio Extractor & Chunking)"]
            Agent2["02. Transcription Agent\n(Whisper / Sarvam AI STT)"]
            Agent3["03. Title Agent\n(Mistral LLM)"]
            Agent4["04. Summary Agent\n(Mistral LLM Sectional Synthesis)"]
            Agent5["05. Knowledge Agent\n(Sentence Transformers Embeddings + ChromaDB)"]
        end
    end

    UI -->|POST /api/analyze| API
    API --> SessionService
    SessionService -->|Background Thread| Agent1
    Agent1 --> Agent2 --> Agent3 --> Agent4 --> Agent5
    
    SessionService -.->|Server-Sent Events /api/analyze/{id}/events| PipelineUI
    Agent5 -->|Complete & Persist| SessionService
    PipelineUI -->|Auto Redirect on Completion| ResultsUI
    ResultsUI -->|POST /api/analyze/{id}/chat| API
    API -->|Similarity Search & RAG Context| Agent5
```

---

## 📁 Project Structure

```text
recall-space/
├── backend/                  # FastAPI Application & AI Pipeline
│   ├── main.py              # Application entrypoint & CORS configuration
│   ├── api/                 # Endpoint routers (analyze, health, chat, etc.)
│   ├── core/                # Core AI modules (transcriber, summarizer, rag_engine)
│   ├── services/            # Session state lifecycle & background thread runner
│   ├── utils/               # Audio downloader (yt-dlp) & chunking utilities
│   ├── vector_db/           # Isolated ChromaDB vector storage collections
│   └── requirements.txt     # Python backend dependencies
│
└── frontend/                 # React Workspace UI
    ├── src/
    │   ├── components/      # AgentPipeline, ProcessingLog, RagChat, ResultsTabs
    │   ├── pages/           # Dashboard, Processing, Results workspace pages
    │   ├── hooks/           # useAnalysis custom hook (SSE & state management)
    │   ├── services/        # API service wrapper
    │   └── constants/       # Pipeline agents metadata & Lucide icons
    ├── package.json
    └── vite.config.js
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **FFmpeg** installed and added to system `PATH`

---

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # On Windows (PowerShell):
   .\.venv\Scripts\Activate.ps1
   # On Linux/macOS:
   source .venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Environment Configuration:  
   Create a `.env` file in the `backend/` directory:
   ```env
   MISTRAL_API_KEY=your_mistral_api_key_here
   SARVAM_API_KEY=your_sarvam_api_key_here
   WHISPER_MODEL=base
   SARVAM_STT_MODEL=saaras:v1
   ```

5. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend runs at `http://127.0.0.1:8000`. API docs available at `http://127.0.0.1:8000/docs`.

---

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The application runs at `http://localhost:5173`.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Backend status check |
| `POST` | `/api/analyze` | Start analysis from YouTube URL |
| `POST` | `/api/analyze/upload` | Start analysis from uploaded file |
| `GET` | `/api/analyze/{id}/status` | Check session stage and progress percentage |
| `GET` | `/api/analyze/{id}/events` | Real-time Server-Sent Events (SSE) stream |
| `GET` | `/api/analyze/{id}/results` | Retrieve generated title, transcript, and summary |
| `POST` | `/api/analyze/{id}/chat` | Query RAG knowledge base |

---

## 📜 License & Copyright

© 2026 **Recall Space** · All rights reserved.
