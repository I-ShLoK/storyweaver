from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models import (
    RegenerateSceneRequest,
    Scene,
    SceneListResponse,
    SceneUpdateRequest,
)
from app.pipeline.orchestrator import regenerate_scene
from app.state import store

router = APIRouter()


@router.get("/{document_id}", response_model=SceneListResponse)
def list_scenes(document_id: str) -> SceneListResponse:
    scenes = store.get_scenes(document_id)
    if not scenes:
        raise HTTPException(status_code=404, detail="Document not found or no scenes")
    return SceneListResponse(document_id=document_id, scenes=scenes)


@router.put("/{document_id}/{scene_id}", response_model=Scene)
def update_scene(document_id: str, scene_id: int, payload: SceneUpdateRequest) -> Scene:
    scenes = store.get_scenes(document_id)
    target = next((s for s in scenes if s.scene_id == scene_id), None)
    if target is None:
        raise HTTPException(status_code=404, detail="Scene not found")

    updated = Scene(
        scene_id=target.scene_id,
        source_section=target.source_section,
        summary=payload.summary or target.summary,
        script=payload.script or target.script,
        visual_prompt=payload.visual_prompt or target.visual_prompt,
        narration_audio=payload.narration_audio or target.narration_audio,
        video_segment=payload.video_segment or target.video_segment,
    )

    store.update_scene(document_id, updated)
    return updated


@router.post("/regenerate", response_model=Scene)
def regenerate_single_scene(payload: RegenerateSceneRequest) -> Scene:
    try:
        return regenerate_scene(payload.document_id, payload.scene_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Scene or document not found")

