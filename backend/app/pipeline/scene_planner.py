from __future__ import annotations

from typing import List


def plan_scenes(sections: List[str]) -> List[str]:
    """
    Map document sections to scene summaries.
    This is a placeholder heuristic that could be replaced with an LLM call.
    """
    summaries: List[str] = []
    for idx, section in enumerate(sections):
        prefix = section[:200].replace("\n", " ")
        summaries.append(f"Scene {idx + 1}: {prefix}...")
    return summaries

