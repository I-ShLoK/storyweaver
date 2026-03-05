from __future__ import annotations

from typing import List


def compose_video_segments(visual_prompts: List[str], narration_audio: List[str]) -> List[str]:
    """
    Stub video composition.
    In a full implementation, this would render video clips and return file paths.
    """
    segments: List[str] = []
    for idx, (prompt, audio) in enumerate(zip(visual_prompts, narration_audio)):
        segments.append(
            f"video://segment_{idx}.mp4?prompt={prompt[:50]}&audio={audio}"
        )
    return segments

