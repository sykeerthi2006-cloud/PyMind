# PyMind — Personal Python AI Assistant

A modern, full-stack, personal Python programming question-answering chatbot built with **React**, **Vite**, **Tailwind CSS**, and **FastAPI**. PyMind answers natural-language Python questions using a curated, extensible JSON knowledge base and a pure-Python **TF-IDF + Cosine Similarity** retrieval engine—requiring **no paid API keys**.

---

## 1. Project Overview

**PyMind** delivers a clean, distraction-free conversational AI interface inspired by ChatGPT, Claude, and Perplexity, tailored specifically for learning and revising Python programming. Users can ask questions in natural language, explore syntax-highlighted code examples, browse the built-in Python knowledge base, manage multiple conversations, and export chats as Markdown.

## 2. Problem Statement

Beginners and students learning Python often spend excessive time sifting through fragmented documentation or relying on external paid AI services for quick conceptual clarifications and code examples. There is a need for a lightweight, offline-capable, transparent, and well-designed personal Python assistant that retrieves accurate answers from a verified Python knowledge base.

## 3. Objectives

- Accept natural-language Python questions and normalize queries (synonyms, stemming, stopword removal).
- Retrieve the most relevant topic using **TF-IDF vectorization**, **cosine similarity**, and **keyword/phrase boosting**.
- Handle follow-up context, greetings, low-confidence queries, and out-of-scope questions gracefully without hallucinating.
- Provide a responsive, accessible, modern two-panel chat UI with light/dark themes, syntax highlighting, and persistent local chat history.

## 4. Features

- **Conversational Python QA Engine:** Pure-Python TF-IDF + cosine similarity retriever with context-aware follow-up resolution and out-of-scope detection.
- **36 Curated Python Topics:** Fundamentals, control flow, data structures, OOP, exception & file handling, comprehensions, generators, decorators, NumPy, Pandas, Matplotlib, and ML basics.
- **Modern Two-Panel UI:** Collapsible sidebar, mobile drawer, welcome screen with 6 interactive starter cards, and clean message bubbles.
- **Rich Markdown & Code Blocks:** Headings, lists, tables, inline code, Prism syntax highlighting, and one-click **Copy Code** / **Copy Answer**.
- **Full Conversation Management:** New chat (`Ctrl+Shift+O`), search history, inline rename, delete, clear all with confirmation, and **Export as Markdown (`.md`)**.
- **Interactive Controls:** Regenerate response, Thumbs Up / Thumbs Down feedback states, follow-up suggestion chips, Topic Explorer modal, and Settings modal.
- **Light & Dark Mode:** Persistent theme preference with clean contrast.

## 5. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS v4, Lucide React, `react-markdown`, `remark-gfm`, `react-syntax-highlighter` |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic |
| **QA Engine** | Pure-Python Text Preprocessor, TF-IDF + Cosine Similarity Retriever, Context-Aware Engine |
| **Knowledge Base** | Structured JSON (`python_kb.json`) |
| **Storage** | Browser `localStorage` (architected for future SQLite/PostgreSQL integration) |

## 6. System Architecture

```mermaid
flowchart LR
    U[User Browser] --> FE[React + Vite Frontend]
    FE -->|REST JSON /api/chat| BE[FastAPI Backend]
    BE --> V[Input Validator]
    V --> P[Query Preprocessor & Synonym Expander]
    P --> R[TF-IDF + Cosine Similarity Retriever]
    KB[(python_kb.json)] --> R
    R --> E[Context & Confidence Engine]
    E -->|Answer + Confidence + Suggestions| FE
    FE <--> LS[(localStorage History & Preferences)]
```

## 7. Project Folder Structure

```text
pymind/
├── backend/
│   ├── app/
│   │   ├── chatbot/
│   │   │   ├── engine.py          # Context-aware QA engine & fallbacks
│   │   │   ├── preprocessor.py    # Normalization, synonyms, stemming
│   │   │   └── retriever.py       # TF-IDF + cosine similarity + keyword boost
│   │   ├── knowledge_base/
│   │   │   ├── loader.py          # JSON loader & validator
│   │   │   └── python_kb.json     # 36 structured Python topics
│   │   ├── routes/
│   │   │   ├── chat.py            # POST /api/chat
│   │   │   ├── health.py          # GET /api/health
│   │   │   └── knowledge.py       # GET /api/knowledge-base
│   │   ├── utils/
│   │   │   └── validators.py      # Request validation
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/
│   │   └── test_engine.py
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── pymind-icon.svg
│   ├── src/
│   │   ├── components/            # Sidebar, WelcomeScreen, MessageBubble, CodeBlock, Modals
│   │   ├── hooks/                 # useConversations, useTheme
│   │   ├── pages/                 # ChatPage
│   │   ├── services/              # api.js, storage.js
│   │   ├── styles/                # index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## 8. Installation & Execution Instructions (Windows PowerShell)

### Backend Setup & Run
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
The backend API runs at `http://127.0.0.1:8000` (interactive Swagger docs at `http://127.0.0.1:8000/docs`).

### Frontend Setup & Run
Open a second PowerShell terminal:
```powershell
cd frontend
npm install
npm run dev
```
The frontend runs at `http://localhost:5173` and proxies `/api` requests to the FastAPI backend.

## 9. API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns API status, version, and count of loaded KB topics. |
| `GET` | `/api/knowledge-base` | Returns all KB topics and categories (supports `?category=` filter). |
| `POST` | `/api/chat` | Accepts `{ "question": "...", "history": [...] }` and returns the matched answer, topic, confidence score, status, and follow-up suggestions. |

## 10. Knowledge Base Explanation

Each entry in `backend/app/knowledge_base/python_kb.json` contains:
- `id`, `title`, `category`
- `keywords` and `sample_questions` (used for weighted TF-IDF indexing and phrase matching)
- `summary` and `related_topics` (powers the Topic Explorer and follow-up suggestion chips)
- `answer` (rich Markdown with explanations, tables, and Python code examples)

To add a new topic, simply append a new JSON object to `python_kb.json` and restart the backend.

## 11. Screenshots

> *Add screenshots after running locally:*
> - `docs/screenshots/welcome-dark.png` — Welcome Screen (Dark Mode)
> - `docs/screenshots/chat-light.png` — Active Python Conversation (Light Mode)
> - `docs/screenshots/topic-explorer.png` — Python Knowledge Base Explorer

## 12. Future Enhancements

- Persist conversations in SQLite / PostgreSQL with user authentication.
- Add semantic embeddings (e.g., local sentence-transformers) alongside TF-IDF for hybrid retrieval.
- Add an interactive in-browser Python code runner (Pyodide) for executing examples directly in chat.

## 13. Author / Contributor

- **Project:** PyMind — Personal Python AI Assistant
- **License:** MIT License (see `LICENSE`)
