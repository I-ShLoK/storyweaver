from __future__ import annotations

from typing import List


def generate_visual_prompts(scene_summaries: List[str]) -> List[str]:
    """
    Generate text prompts describing visuals for each scene.
    In a real system, this would drive an image or video generation model.
    """
    prompts: List[str] = []
    for summary in scene_summaries:
        prompts.append(
            f"Create an illustrative animation that matches this description: {summary}"
        )
    return prompts

