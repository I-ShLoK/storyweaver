"use client";

import { useState } from "react";

type Scene = {
  scene_id: number;
  source_section: string;
  summary: string;
  script: string;
  visual_prompt: string;
  narration_audio: string;
  video_segment: string;
};

type DocumentUploadResponse = {
  document_id: string;
  scenes: Scene[];
};

const API_BASE = "http://localhost:8000/api";

export default function HomePage() {
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [selectedSceneId, setSelectedSceneId] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const selectedScene = scenes.find((s) => s.scene_id === selectedSceneId) ?? null;

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatusMessage("Running StoryWeaver pipeline on your document...");

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/documents/upload`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        throw new Error("Failed to upload document");
      }
      const data: DocumentUploadResponse = await res.json();
      setDocumentId(data.document_id);
      setScenes(data.scenes);
      setSelectedSceneId(data.scenes[0]?.scene_id ?? null);
      setStatusMessage(`Document processed into ${data.scenes.length} scenes.`);
    } catch (err) {
      console.error(err);
      setStatusMessage("Error: unable to process document.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleSceneFieldChange<K extends keyof Scene>(field: K, value: Scene[K]) {
    if (!selectedScene) return;
    const updated = { ...selectedScene, [field]: value };
    setScenes((prev) =>
      prev.map((s) => (s.scene_id === updated.scene_id ? updated : s)),
    );
  }

  async function saveSceneEdits() {
    if (!documentId || !selectedScene) return;
    setStatusMessage("Saving scene edits...");
    try {
      const res = await fetch(
        `${API_BASE}/scenes/${documentId}/${selectedScene.scene_id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            summary: selectedScene.summary,
            script: selectedScene.script,
            visual_prompt: selectedScene.visual_prompt,
            narration_audio: selectedScene.narration_audio,
            video_segment: selectedScene.video_segment,
          }),
        },
      );
      if (!res.ok) throw new Error("Failed to save scene");
      const updated: Scene = await res.json();
      setScenes((prev) =>
        prev.map((s) => (s.scene_id === updated.scene_id ? updated : s)),
      );
      setStatusMessage("Scene edits saved.");
    } catch (err) {
      console.error(err);
      setStatusMessage("Error: unable to save scene edits.");
    }
  }

  async function regenerateSelectedScene() {
    if (!documentId || selectedSceneId == null) return;
    setIsRegenerating(true);
    setStatusMessage("Regenerating selected scene via pipeline...");
    try {
      const res = await fetch(`${API_BASE}/scenes/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_id: documentId,
          scene_id: selectedSceneId,
        }),
      });
      if (!res.ok) throw new Error("Failed to regenerate scene");
      const updated: Scene = await res.json();
      setScenes((prev) =>
        prev.map((s) => (s.scene_id === updated.scene_id ? updated : s)),
      );
      setStatusMessage("Scene regenerated without touching other scenes.");
    } catch (err) {
      console.error(err);
      setStatusMessage("Error: unable to regenerate scene.");
    } finally {
      setIsRegenerating(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-10 lg:flex-row">
      <section className="glass-panel flex flex-1 flex-col gap-6 p-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              StoryWeaver Studio
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Turn structured content into editable, regenerable video scenes.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <label className="primary-btn cursor-pointer text-xs">
              <span>{isUploading ? "Processing..." : "Upload document"}</span>
              <input
                type="file"
                accept=".txt,.md,.pdf,.docx"
                className="hidden"
                onChange={handleUpload}
                disabled={isUploading}
              />
            </label>
            {documentId && (
              <span className="pill">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                doc: {documentId.slice(0, 8)}…
              </span>
            )}
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-hidden lg:flex-row">
          <aside className="flex w-full flex-col gap-3 lg:w-64">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Scenes</span>
              <span>{scenes.length ? `${scenes.length} total` : "None yet"}</span>
            </div>
            <div className="glass-panel flex-1 overflow-y-auto p-2">
              {scenes.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-500">
                  Upload a document to generate scenes.
                </div>
              ) : (
                <ul className="space-y-1 text-sm">
                  {scenes.map((scene) => (
                    <li key={scene.scene_id}>
                      <button
                        type="button"
                        onClick={() => setSelectedSceneId(scene.scene_id)}
                        className={`w-full rounded-lg px-3 py-2 text-left transition ${
                          selectedSceneId === scene.scene_id
                            ? "bg-accent/20 text-accent"
                            : "hover:bg-surface text-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs uppercase tracking-wide text-slate-400">
                            Scene {scene.scene_id + 1}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                          {scene.summary}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <section className="glass-panel flex-1 overflow-hidden p-4">
            {selectedScene ? (
              <div className="flex h-full flex-col gap-4">
                <header className="flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold">
                      Scene {selectedScene.scene_id + 1} Editor
                    </h2>
                    <p className="text-xs text-slate-400">
                      Edit script, visuals, narration, and timing. Regenerate only
                      this scene via the agentic pipeline.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveSceneEdits}
                      className="secondary-btn text-xs"
                    >
                      Save edits
                    </button>
                    <button
                      type="button"
                      onClick={regenerateSelectedScene}
                      disabled={isRegenerating}
                      className="primary-btn text-xs"
                    >
                      {isRegenerating ? "Regenerating…" : "Regenerate scene"}
                    </button>
                  </div>
                </header>

                <div className="grid flex-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Source section</label>
                      <textarea
                        className="min-h-[100px] rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.source_section}
                        readOnly
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Summary</label>
                      <textarea
                        className="min-h-[80px] rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.summary}
                        onChange={(e) =>
                          handleSceneFieldChange("summary", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Script</label>
                      <textarea
                        className="min-h-[140px] rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.script}
                        onChange={(e) =>
                          handleSceneFieldChange("script", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Visual prompt</label>
                      <textarea
                        className="min-h-[100px] rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.visual_prompt}
                        onChange={(e) =>
                          handleSceneFieldChange("visual_prompt", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Narration audio ref</label>
                      <input
                        className="rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.narration_audio}
                        onChange={(e) =>
                          handleSceneFieldChange("narration_audio", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <label className="text-slate-300">Video segment ref</label>
                      <input
                        className="rounded-lg border border-borderSoft bg-surface/80 p-2 text-xs text-slate-200 outline-none focus:ring-2 focus:ring-accent"
                        value={selectedScene.video_segment}
                        onChange={(e) =>
                          handleSceneFieldChange("video_segment", e.target.value)
                        }
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        In a full implementation, this would point to a rendered
                        clip; for now, it is a symbolic reference string.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-slate-400">
                <p className="pill">No scene selected</p>
                <p>Upload a document and pick a scene to start editing.</p>
              </div>
            )}
          </section>
        </div>

        {statusMessage && (
          <footer className="mt-2 text-xs text-slate-400">{statusMessage}</footer>
        )}
      </section>
    </main>
  );
}

