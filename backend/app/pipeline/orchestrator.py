from __future__ import annotations

import uuid
from typing import List, Tuple

from app.models import Scene
from app.pipeline.content_parser import parse_content
from app.pipeline.scene_planner import plan_scenes
from app.pipeline.script_generator import generate_scripts
from app.pipeline.visual_generator import generate_visual_prompts
from app.pipeline.voice_generator import synthesize_narration
from app.state import store
from app.video.composer import compose_video_segments


def run_full_pipeline(raw_text: str) -> Tuple[str, List[Scene]]:
    """
    Run the full multi-agent pipeline on the input document text.
    Returns (document_id, scenes).
    """
    sections = parse_content(raw_text)
    summaries = plan_scenes(sections)
    scripts = generate_scripts(summaries)
    visual_prompts = generate_visual_prompts(summaries)
    narration_audio = synthesize_narration(scripts)
    video_segments = compose_video_segments(visual_prompts, narration_audio)

    scenes: List[Scene] = []
    for idx, section in enumerate(sections):
        scenes.append(
            Scene(
                scene_id=idx,
                source_section=section,
                summary=summaries[idx],
                script=scripts[idx],
                visual_prompt=visual_prompts[idx],
                narration_audio=narration_audio[idx],
                video_segment=video_segments[idx],
            )
        )

    document_id = str(uuid.uuid4())
    store.save_scenes(document_id, scenes)
    return document_id, scenes


def regenerate_scene(document_id: str, scene_id: int) -> Scene:
    """
    Regenerate a single scene using the stored source section as input.
    """
    scenes = store.get_scenes(document_id)
    target = next((s for s in scenes if s.scene_id == scene_id), None)
    if target is None:
        raise ValueError("Scene not found")

    # For now, we simply re-run the downstream agents based on the existing summary/script.
    # In a more advanced setup, you'd start from the source_section and reflow dependencies.
    new_script = generate_scripts([target.summary])[0]
    new_visual_prompt = generate_visual_prompts([target.summary])[0]
    new_narration = synthesize_narration([new_script])[0]
    new_video_segment = compose_video_segments([new_visual_prompt], [new_narration])[0]

    updated = Scene(
        scene_id=target.scene_id,
        source_section=target.source_section,
        summary=target.summary,
        script=new_script,
        visual_prompt=new_visual_prompt,
        narration_audio=new_narration,
        video_segment=new_video_segment,
    )

    store.update_scene(document_id, updated)
    return updated

