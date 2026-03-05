# StoryWeaver

Agentic AI system that converts structured content (research papers, lecture notes, reports) into editable video scenes with selective scene regeneration.

## Tech Stack

- Backend: FastAPI (Python)
- Frontend: Next.js + TailwindCSS (TypeScript)

## High-Level Architecture

Content Input → Content Parser Agent → Scene Planner Agent → Script Generator Agent → Visual Generator Agent → Voice Generator Agent → Video Composer → Scene Editor Dashboard → Selective Regeneration Engine

Each scene is represented as:

```json
{
  "scene_id": 0,
  "source_section": "string",
  "summary": "string",
  "script": "string",
  "visual_prompt": "string",
  "narration_audio": "string",
  "video_segment": "string"
}
```

## Project Structure

- `backend/` – FastAPI app, agents, and video utilities
- `frontend/` – Next.js + Tailwind scene editor dashboard

## Getting Started

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

