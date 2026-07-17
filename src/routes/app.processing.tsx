import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, ProgressBar } from "@/components/app-shell";
import { Cpu, Pause, X, CheckCircle, AlertCircle, Sparkles, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/app/processing")({
  head: () => ({ meta: [{ title: "AI Processing — ClipMind AI" }] }),
  component: ProcessingPageWrapper,
});

function ProcessingPageWrapper() {
  return (
    <ErrorBoundary>
      <ProcessingPage />
    </ErrorBoundary>
  );
}

function ProcessingPage() {
  const navigate = useNavigate();
  const [latestUploadId, setLatestUploadId] = useState<string | null>(null);

  useEffect(() => {
    const cached = localStorage.getItem("latest_upload_id");
    if (cached) {
      setLatestUploadId(cached);
    }
  }, []);

  const { data: videos = [], isLoading, error, refetch } = useQuery({
    queryKey: ["processing-videos"],
    queryFn: async () => {
      const res = await apiClient.get("/videos");
      return res.data as any[];
    },
    refetchInterval: 3000, // Poll the server every 3 seconds for live updates
    refetchIntervalInBackground: true, // Poll even when browser tab is inactive
  });

  if (error) {
    throw error;
  }

  // Filter for active/recently processed jobs
  const activeJobs = videos.filter((v: any) => {
    const isLatest = v.id === latestUploadId;
    return v.status !== "ready" || isLatest;
  });

  const getStageAndProgress = (status: string) => {
    switch (status) {
      case "queued":
        return { stage: "QUEUED", progress: 10, color: "text-muted-foreground bg-surface" };
      case "extracting_audio":
        return { stage: "DEMUXING", progress: 25, color: "text-primary bg-primary/10" };
      case "transcribing":
      case "processing":
      case "processing_audio":
        return { stage: "TRANSCRIPTION", progress: 45, color: "text-primary bg-primary/10" };
      case "summarizing":
      case "processing_nlp":
        return { stage: "SUMMARIZATION", progress: 80, color: "text-secondary bg-secondary/10" };
      case "ready":
      case "completed":
        return { stage: "COMPLETED", progress: 100, color: "text-success bg-success/10" };
      case "failed":
        return { stage: "FAILED", progress: 0, color: "text-destructive bg-destructive/10" };
      default:
        return { stage: "PROCESSING", progress: 40, color: "text-primary bg-primary/10" };
    }
  };

  const getEngineMeta = (status: string) => {
    if (status === "processing" || status === "processing_audio" || status === "transcribing") return "WHISPER V2";
    if (status === "processing_nlp" || status === "summarizing") return "BART-LARGE-CNN";
    if (status === "queued") return "QUEUED";
    return "Base Engine";
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/videos/${id}`);
      refetch();
    } catch (err) {
      console.error("Failed to delete video:", err);
    }
  };

  return (
    <AppShell title="AI processing" subtitle="Live queue across transcription, moments, and summarization">
      <Panel>
        <PanelHeader
          title="Active jobs"
          action={
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              {activeJobs.length} in flight
            </span>
          }
        />
        {isLoading ? (
          <ProcessingSkeleton />
        ) : activeJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Sparkles className="size-8 text-muted-foreground animate-pulse" />
            <h3 className="mt-4 text-sm font-semibold text-foreground">No active jobs</h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-xs">
              All uploads have completed successfully. Check the video library to view results.
            </p>
            <button
              onClick={() => navigate({ to: "/app/library" })}
              className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              Go to Library
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {activeJobs.map((j: any) => {
              const { stage, progress, color } = getStageAndProgress(j.status);
              const isFinished = j.status === "ready";
              const isFailed = j.status === "failed";
              const isQueued = j.status === "queued";

              return (
                <li
                  key={j.id}
                  className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_10rem_10rem_auto] sm:items-center group hover:bg-surface/10 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground">{j.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      <Cpu className="size-3 text-primary" /> {getEngineMeta(j.status)}
                    </div>
                  </div>
                  <div className={isQueued ? "animate-pulse" : ""}>
                    <div className={`mb-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-widest ${color}`}>
                      {isFinished && <CheckCircle className="size-3" />}
                      {isFailed && <AlertCircle className="size-3" />}
                      {stage} • {progress}%
                    </div>
                    <ProgressBar value={progress} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {isFinished ? "Completed" : isFailed ? "Halted" : "ETA ~2m"}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate({ to: `/app/videos/${j.id}` })}
                      className="rounded-full bg-primary/20 hover:bg-primary/30 px-3.5 py-1.5 text-xs font-semibold text-primary hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      {isFinished ? "View Insights" : "Open Workspace"}
                    </button>
                    <button
                      onClick={() => handleDelete(j.id)}
                      className="grid size-8 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:scale-[1.05] active:scale-[0.95] transition-all"
                      aria-label="Remove task from queue"
                      title="Remove task from queue"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </AppShell>
  );
}

function ProcessingSkeleton() {
  return (
    <ul className="divide-y divide-border/60 animate-pulse">
      {[1, 2, 3].map((i) => (
        <li key={i} className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_10rem_10rem_auto] sm:items-center">
          <div className="space-y-2">
            <div className="h-4 bg-primary/10 rounded w-1/2" />
            <div className="h-3 bg-primary/10 rounded w-1/4" />
          </div>
          <div>
            <div className="h-3 bg-primary/10 rounded w-1/3 mb-1" />
            <div className="h-2.5 bg-primary/10 rounded w-full" />
          </div>
          <div className="h-4 bg-primary/10 rounded w-1/4" />
          <div className="h-8 w-16 bg-primary/10 rounded-full" />
        </li>
      ))}
    </ul>
  );
}
