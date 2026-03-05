from __future__ import annotations

from typing import List


def generate_scripts(scene_summaries: List[str]) -> List[str]:
    """
    Generate simple narration scripts from scene summaries.
    Replace with an LLM-powered writer for production use.
    """
    scripts: List[str] = []
    for summary in scene_summaries:
        scripts.append(
            f"NARRATOR: {summary} This scene explains the key ideas in a clear and engaging way."
        )
    return scripts

