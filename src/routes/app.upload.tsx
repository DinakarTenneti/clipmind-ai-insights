import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, ProgressBar } from "@/components/app-shell";
import { UploadCloud, FileVideo, Sparkles } from "lucide-react";
import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";

export const Route = createFileRoute("/app/upload")({
  head: () => ({ meta: [{ title: "Upload — ClipMind AI" }] }),
  component: UploadPageWrapper,
});

function UploadPageWrapper() {
  return (
    <ErrorBoundary>
      <UploadPage />
    </ErrorBoundary>
  );
}

function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("Q4 kickoff recording");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Meeting");
  const [language, setLanguage] = useState("en");
  
  const [requestTranscript, setRequestTranscript] = useState(true);
  const [requestMoments, setRequestMoments] = useState(true);
  const [requestSummary, setRequestSummary] = useState(true);
  
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      setUploadProgress(0);
      const res = await apiClient.post("/videos/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        },
      });
      return res.data;
    },
    onSuccess: (data: any) => {
      if (data && data.video_id) {
        localStorage.setItem("latest_upload_id", data.video_id);
      }
      navigate({ to: "/app/processing" });
    },
    onError: (err: any) => {
      setUploadProgress(null);
      console.error(err);
      alert("AI Processing initialization failed. Make sure the server and database are reachable.");
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      // Automatically derive title if not custom-set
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

  const handleSubmit = () => {
    if (!file) {
      alert("Please select or drop a video or audio file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("description", description || `[${category}] Media`);
    formData.append("category", category);
    formData.append("language", language);
    formData.append("request_transcript", requestTranscript.toString());
    formData.append("request_moments", requestMoments.toString());
    formData.append("request_summary", requestSummary.toString());

    uploadMutation.mutate(formData);
  };

  return (
    <AppShell title="Upload media" subtitle="Drop a file, paste a link, or select from your device. Any length, up to 4K.">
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
              accept="video/mp4, audio/mpeg, audio/mp3, .mp4, .mp3, .mkv, .mov, .avi"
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
                : "MP4, MP3, MOV, WEBM, MKV up to 5GB. Or click to browse files."}
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20"
            >
              {file ? "Change file" : "Browse files"}
            </button>
          </div>

          {/* Currently uploading */}
          {uploadProgress !== null && (
            <Panel>
              <PanelHeader title="Uploading" action={<span className="text-xs text-muted-foreground">1 file</span>} />
              <div className="space-y-4 p-5">
                <div className="flex items-center gap-4">
                  <div className="grid size-12 shrink-0 place-items-center rounded border border-border bg-background">
                    <FileVideo className="size-5 text-primary animate-bounce" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{file?.name}</div>
                    <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      {file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : ""} • {uploadProgress}% uploaded
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={uploadProgress} />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Note: Axios cancel token could be wired here if needed
                      setUploadProgress(null);
                    }}
                    className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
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
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h3 className="font-display text-base font-semibold">Media details</h3>
          </div>
          <div className="space-y-4">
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
              onClick={handleSubmit}
              disabled={uploadMutation.isPending}
              className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-transform disabled:opacity-50"
            >
              {uploadMutation.isPending ? "Uploading & Analyzing..." : "Process with AI"}
            </button>
          </div>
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

