from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import documents, scenes


def create_app() -> FastAPI:
    app = FastAPI(title="StoryWeaver API", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
    app.include_router(scenes.router, prefix="/api/scenes", tags=["scenes"])

    return app


app = create_app()

