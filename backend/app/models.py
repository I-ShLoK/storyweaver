from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel


class Scene(BaseModel):
    scene_id: int
    source_section: str
    summary: str
    script: str
    visual_prompt: str
    narration_audio: str
    video_segment: str


class DocumentUploadResponse(BaseModel):
    document_id: str
    scenes: List[Scene]


class SceneUpdateRequest(BaseModel):
    summary: Optional[str] = None
    script: Optional[str] = None
    visual_prompt: Optional[str] = None
    narration_audio: Optional[str] = None
    video_segment: Optional[str] = None


class SceneListResponse(BaseModel):
    document_id: str
    scenes: List[Scene]


class RegenerateSceneRequest(BaseModel):
    document_id: str
    scene_id: int

