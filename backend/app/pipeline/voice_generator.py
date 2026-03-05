from __future__ import annotations

from typing import List


def synthesize_narration(scripts: List[str]) -> List[str]:
    """
    Stub for TTS engine.
    Returns fake 'paths' to narration audio files for now.
    """
    return [f"audio://narration_scene_{idx}.mp3" for idx, _ in enumerate(scripts)]

