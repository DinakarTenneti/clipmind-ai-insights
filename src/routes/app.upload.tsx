import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, ProgressBar } from "@/components/app-shell";
import { UploadCloud, FileVideo, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { ErrorBoundary } from "@/components/error-boundary";
import { addLectureToClassroom } from "@/services/classroomStore";

export const Route = createFileRoute("/app/upload")({
  head: () => ({ meta: [{ title: "Upload — ClipMind AI" }] }),
  component: UploadPageWrapper,
});

import { RoleGuard } from "@/components/auth/RoleGuard";

function UploadPageWrapper() {
  return (
    <ErrorBoundary>
      <RoleGuard
        allowedRoles={["creator", "content_creator", "educator"]}
        fallback={
          <AppShell title="Upload Video" subtitle="Access restricted">
            <div className="rounded-xl border border-warning/20 bg-warning/10 p-8 text-center text-warning">
              <AlertCircle className="mx-auto size-12 mb-3 text-warning" />
              <h2 className="font-display text-xl font-bold">Upload Restricted for Learner & Admin Roles</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Video upload capabilities are reserved for Content Creators and Educators. Learners and Administrators do not upload content directly.
              </p>
            </div>
          </AppShell>
        }
      >
        <UploadPage />
      </RoleGuard>
    </ErrorBoundary>
  );
}

function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form States
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("Q4 kickoff recording");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Meeting");
  const [language, setLanguage] = useState("en");

  const [requestTranscript, setRequestTranscript] = useState(true);
  const [requestMoments, setRequestMoments] = useState(true);
  const [requestSummary, setRequestSummary] = useState(true);

  // Upload Progress & State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [backendOffline, setBackendOffline] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const progressTimerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setTitle(selected.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setTitle(selected.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleCancelUpload = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setIsUploading(false);
    setUploadProgress(0);
    setBackendOffline(false);
  };

  const handleStartUpload = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!file) {
      alert("Please select or drop a video or audio file first.");
      return;
    }

    handleCancelUpload();

    const blobUrl = URL.createObjectURL(file);

    setIsUploading(true);
    setUploadProgress(10);
    setBackendOffline(false);

    // 1. Try Live FastAPI Backend
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title || file.name);
      formData.append("description", description || `[${category}] Media`);
      formData.append("category", category);
      formData.append("language", language);
      formData.append("request_transcript", String(requestTranscript));
      formData.append("request_moments", String(requestMoments));
      formData.append("request_summary", String(requestSummary));
      formData.append("generate_transcript", String(requestTranscript));
      formData.append("detect_moments", String(requestMoments));
      formData.append("generate_summary", String(requestSummary));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout check

      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch("http://127.0.0.1:8000/api/v1/videos/upload", {
        method: "POST",
        body: formData,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const videoId = data.video_id || `up_${Date.now()}`;
        localStorage.setItem("latest_upload_id", videoId);
        localStorage.setItem(`clipmind_video_blob_${videoId}`, blobUrl);

        // Add to persistent classroom store
        addLectureToClassroom({
          id: videoId,
          classroomId: "c101-demo-uuid",
          title: title || file.name.replace(/\.[^/.]+$/, ""),
          description: description || "Classroom lecture module with synchronized AI transcript and summaries.",
          videoUrl: blobUrl,
          blobUrl: blobUrl,
          duration: "03:45",
          category: category || "Lecture",
          status: "READY",
        });

        setUploadProgress(100);
        setTimeout(() => {
          setIsUploading(false);
          navigate({ to: "/app/videos/$id", params: { id: videoId } });
        }, 500);
        return;
      } else {
        throw new Error("Backend response error");
      }
    } catch (err) {
      // 2. Graceful Demo Mode Fallback (Completes smoothly from 10% -> 100%)
      setBackendOffline(true);

      let current = 15;
      setUploadProgress(current);

      progressTimerRef.current = setInterval(() => {
        current += 15;
        if (current >= 100) {
          if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          setUploadProgress(100);

          const demoId = `up_${Date.now()}`;
          localStorage.setItem("latest_upload_id", demoId);
          localStorage.setItem(`clipmind_video_blob_${demoId}`, blobUrl);

          // Add to persistent classroom store
          addLectureToClassroom({
            id: demoId,
            classroomId: "c101-demo-uuid",
            title: title || file.name.replace(/\.[^/.]+$/, ""),
            description: description || "Classroom lecture module with synchronized AI transcript and summaries.",
            videoUrl: blobUrl,
            blobUrl: blobUrl,
            duration: "03:45",
            category: category || "Lecture",
            status: "READY",
          });

          // Auto-navigate to video details after reaching 100%
          setTimeout(() => {
            setIsUploading(false);
            navigate({ to: "/app/videos/$id", params: { id: demoId } });
          }, 800);
        } else {
          setUploadProgress(current);
        }
      }, 250);
    }
  };

  return (
    <AppShell title="Upload media" subtitle="Drop a file, paste a link, or select from your device. Any length, up to 4K.">
      {backendOffline && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs font-semibold text-warning">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-warning" />
            <span>Backend server is offline or unreachable at port 8000. Running in demo mode...</span>
          </div>
          <button onClick={() => setBackendOffline(false)} className="text-warning hover:text-foreground font-bold">
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed py-20 text-center transition-all ${
              isDragOver
                ? "border-primary bg-primary/10 scale-[1.01]"
                : "border-border bg-surface/30 hover:border-primary/60 hover:bg-primary/5"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4, audio/mpeg, audio/mp3, .mp4, .mp3, .mkv, .mov, .avi, .webm, .wav, .ogg, .m4a"
              className="sr-only"
              onChange={handleFileChange}
            />
            <div className="grid size-16 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/30">
              <UploadCloud className="size-7 text-primary" />
            </div>
            <div className="mt-4 font-display text-lg font-semibold">
              {file ? file.name : "Drop your video or audio here"}
            </div>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {file
                ? `${(file.size / (1024 * 1024)).toFixed(1)} MB selected.`
                : "MP4, MP3, MOV, WEBM, MKV, WAV up to 5GB. Or click to browse files."}
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20"
            >
              {file ? "Change file" : "Browse files"}
            </button>
          </div>

          {/* Currently uploading / processing card */}
          {isUploading && (
            <Panel>
              <PanelHeader
                title={uploadProgress >= 100 ? "Processing Media" : "Uploading"}
                action={<span className="text-xs text-muted-foreground">1 file</span>}
              />
              <div className="space-y-4 p-5">
                <div className="flex items-center gap-4">
                  <div className="grid size-12 shrink-0 place-items-center rounded border border-border bg-background">
                    {uploadProgress >= 100 ? (
                      <Loader2 className="size-5 text-primary animate-spin" />
                    ) : (
                      <FileVideo className="size-5 text-primary animate-bounce" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{file?.name || "Ingested Media Payload"}</div>
                    <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      {file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : ""} •{" "}
                      {uploadProgress >= 100
                        ? "Upload complete! Initializing AI transcription & summary pipelines..."
                        : `${uploadProgress}% uploaded`}
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={uploadProgress} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelUpload}
                    className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground hover:bg-surface/80 hover:text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </Panel>
          )}
        </div>

        {/* Metadata form */}
        <Panel className="p-6">
          <form onSubmit={handleStartUpload} className="space-y-4">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="font-display text-base font-semibold">Media details</h3>
            </div>
            <Field label="Title">
              <input
                className="input-base"
                placeholder="Q4 kickoff recording"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={3}
                className="input-base"
                placeholder="Optional notes for context…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category">
                <select
                  className="input-base focus:outline-none"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Meeting</option>
                  <option>Lecture</option>
                  <option>Interview</option>
                  <option>Podcast</option>
                </select>
              </Field>
              <Field label="Language">
                <select
                  className="input-base focus:outline-none"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="ja">Japanese</option>
                </select>
              </Field>
            </div>
            <div className="space-y-2 rounded-lg border border-border bg-background/60 p-3">
              <label className="flex items-center gap-2 text-sm select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestTranscript}
                  onChange={(e) => setRequestTranscript(e.target.checked)}
                  className="size-4 rounded border-border accent-primary"
                />
                Generate transcript
              </label>
              <label className="flex items-center gap-2 text-sm select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestMoments}
                  onChange={(e) => setRequestMoments(e.target.checked)}
                  className="size-4 rounded border-border accent-primary"
                />
                Detect key moments
              </label>
              <label className="flex items-center gap-2 text-sm select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestSummary}
                  onChange={(e) => setRequestSummary(e.target.checked)}
                  className="size-4 rounded border-border accent-primary"
                />
                Generate summary
              </label>
            </div>
            <button
              type="submit"
              disabled={isUploading}
              className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-transform disabled:opacity-50"
            >
              {isUploading
                ? uploadProgress >= 100
                  ? "Initializing AI Pipelines..."
                  : "Uploading & Analyzing..."
                : "Process with AI"}
            </button>
          </form>
        </Panel>
      </div>

      <style>{`.input-base { width: 100%; border-radius: 0.5rem; border: 1px solid var(--color-border); background: color-mix(in oklab, var(--color-surface) 60%, transparent); padding: 0.625rem 0.875rem; font-size: 0.875rem; color: var(--color-foreground); outline: none; }
        .input-base:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px oklch(from var(--color-primary) l c h / 0.3); }`}</style>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
