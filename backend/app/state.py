from __future__ import annotations

from typing import Dict, List

from app.models import Scene


class InMemoryStore:
    """
    Simple in-memory store for demo purposes.
    Replace with a database in production.
    """

    def __init__(self) -> None:
        self._documents: Dict[str, List[Scene]] = {}

    def save_scenes(self, document_id: str, scenes: List[Scene]) -> None:
        self._documents[document_id] = scenes

    def get_scenes(self, document_id: str) -> List[Scene]:
        return self._documents.get(document_id, [])

    def update_scene(self, document_id: str, scene: Scene) -> None:
        scenes = self._documents.get(document_id, [])
        for idx, s in enumerate(scenes):
            if s.scene_id == scene.scene_id:
                scenes[idx] = scene
                break
        self._documents[document_id] = scenes


store = InMemoryStore()

