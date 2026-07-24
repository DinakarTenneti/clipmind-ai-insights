import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, AiBadge } from "@/components/app-shell";
import { Play, FileText, Sparkles, Clock, Download, Share2, AlertCircle } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useState, useRef } from "react";

export const Route = createFileRoute("/app/videos/$id")({
  head: () => ({ meta: [{ title: "Video — ClipMind AI" }] }),
  component: VideoDetailWrapper,
});

const defaultMoments = [
  { t: "00:42", label: "Introduction", score: 78 },
  { t: "04:22", label: "Overview of content details", score: 95, primary: true },
  { t: "08:15", label: "Topic synthesis", score: 88 },
  { t: "12:40", label: "Detailed analysis", score: 92, primary: true },
];

function VideoDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 bg-primary/10 rounded w-1/3 animate-pulse" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="aspect-video bg-primary/10 rounded-2xl border border-border animate-pulse" />
          <div className="h-64 bg-primary/10 rounded-2xl border border-border animate-pulse" />
        </div>
        <div className="space-y-6">
          <div className="h-80 bg-primary/10 rounded-2xl border border-border animate-pulse" />
          <div className="h-64 bg-primary/10 rounded-2xl border border-border animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function VideoDetailWrapper() {
  const { id } = Route.useParams();

  const { data: video, isLoading: videoLoading, error: videoError, refetch: refetchVideo } = useQuery({
    queryKey: ["video-detail", id],
    queryFn: async () => {
      const res = await apiClient.get(`/videos/${id}`);
      return res.data;
    },
  });

  const isCompleted = video?.status === "completed" || video?.status === "ready";

  const { data: transcript, isLoading: transcriptLoading, refetch: refetchTranscript } = useQuery({
    queryKey: ["video-transcript", id],
    queryFn: async () => {
      const res = await apiClient.get(`/videos/${id}/transcript`);
      return res.data;
    },
    enabled: isCompleted,
    retry: false,
  });

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["video-summary", id],
    queryFn: async () => {
      const res = await apiClient.get(`/videos/${id}/summary`);
      return res.data;
    },
    enabled: isCompleted,
    retry: false,
  });

  const { data: moments = [], isLoading: momentsLoading, refetch: refetchMoments } = useQuery({
    queryKey: ["video-moments", id],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`/videos/${id}/key-moments`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          return res.data;
        }
      } catch (err) {}
      const fallbackRes = await apiClient.get(`/videos/${id}/moments`);
      return fallbackRes.data;
    },
    enabled: isCompleted,
    retry: false,
  });

  const handleRefetchAll = () => {
    refetchVideo();
    if (isCompleted) {
      refetchTranscript();
      refetchMoments();
    }
  };

  const handleExport = (format: string = "txt") => {
    const downloadUrl = `http://127.0.0.1:8000/api/v1/videos/${id}/export?format=${format}`;
    window.open(downloadUrl, "_blank");
  };

  return (
    <AppShell
      title={video?.title || "Video Details"}
      subtitle={video ? `Video #${id} • Status: ${video.status}` : "Retrieving video tracking record..."}
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport("txt")}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90"
          >
            <Download className="size-4" /> Export TXT
          </button>
          <button
            onClick={() => handleExport("md")}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface/80"
          >
            .MD
          </button>
          <button
            onClick={() => handleExport("json")}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface/80"
          >
            .JSON
          </button>
        </div>
      }
    >
      <ErrorBoundary onRetry={handleRefetchAll}>
        <VideoDetailInner
          id={id}
          video={video}
          transcript={transcript}
          summary={summary}
          moments={moments}
          isLoading={videoLoading}
          error={videoError}
          refetchTranscript={refetchTranscript}
          refetchVideo={refetchVideo}
        />
      </ErrorBoundary>
    </AppShell>
  );
}

interface VideoDetailInnerProps {
  id: string;
  video: any;
  transcript: any;
  summary: any;
  moments: any[];
  isLoading: boolean;
  error: any;
  refetchTranscript: () => void;
  refetchVideo: () => void;
}

function VideoDetailInner({
  id,
  video,
  transcript,
  summary,
  moments,
  isLoading,
  error,
  refetchTranscript,
  refetchVideo,
}: VideoDetailInnerProps) {
  if (isLoading) {
    return <VideoDetailSkeleton />;
  }

  if (error) {
    throw error;
  }

  // Gate rendering: lock workspace with loader if not fully completed
  if (video.status !== "completed" && video.status !== "ready") {
    const isFailed = video.status === "failed";
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-primary/20 rounded-2xl bg-surface/30 text-center space-y-6 max-w-2xl mx-auto my-12">
        <div className="relative">
          {isFailed ? (
            <AlertCircle className="size-16 text-destructive animate-pulse" />
          ) : (
            <>
              <div className="size-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <Sparkles className="size-6 text-primary absolute inset-0 m-auto animate-pulse" />
            </>
          )}
        </div>
        <div className="max-w-md">
          <h3 className="font-display text-lg font-semibold text-foreground">
            {isFailed ? "AI Analysis Pipeline Failed" : "AI Intelligence is Decoding"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {isFailed 
              ? `We encountered an unexpected error processing "${video.title}". Please try uploading it again.`
              : `We are currently transcribing, summarizing, and detecting key moments for "${video.title}".`
            }
          </p>
          <div className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono-tech text-[10px] uppercase tracking-widest ${isFailed ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
            Status: {video.status}
          </div>
        </div>
        <button
          onClick={refetchVideo}
          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface/80 animate-bounce"
        >
          Check Status Again
        </button>
      </div>
    );
  }

  const videoRef = useRef<HTMLVideoElement>(null);
  const isAudio = video?.video_url?.toLowerCase().split("?")[0].endsWith(".mp3");

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleJump = (secs: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = secs;
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr] animate-fade-in">
      <div className="space-y-6">
        {/* Player */}
        <Panel className="overflow-hidden">
          <div className="relative aspect-video bg-background">
            {video?.video_url ? (
              isAudio ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-surface/20 p-8 border border-border/40 rounded-t-2xl">
                  {/* Premium animated waveform mockup */}
                  <div className="flex items-center gap-1.5 h-16 mb-6">
                    {[30, 45, 60, 25, 75, 45, 90, 50, 30, 60, 40, 70, 85, 30, 45, 60, 20].map((h, i) => (
                      <div
                        key={i}
                        className="w-1.5 rounded-full bg-primary/45 animate-pulse"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${i * 0.08}s`,
                          animationDuration: "1.4s",
                        }}
                      />
                    ))}
                  </div>
                  <audio
                    ref={videoRef as any}
                    src={video.video_url.startsWith("http") ? video.video_url : `http://127.0.0.1:8000${video.video_url}`}
                    controls
                    className="w-full max-w-md"
                  />
                  <span className="mt-4 text-xs text-muted-foreground font-mono-tech uppercase tracking-widest">Audio Track Active</span>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  src={video.video_url.startsWith("http") ? video.video_url : `http://127.0.0.1:8000${video.video_url}`}
                  controls
                  className="w-full h-full object-contain"
                />
              )
            ) : (
              <div className="relative w-full h-full grid place-items-center">
                <div className="grid size-20 place-items-center rounded-full bg-primary/20 ring-2 ring-primary/40 shadow-glow">
                  <Play className="size-8 fill-primary text-primary" />
                </div>
              </div>
            )}
          </div>
          {/* Timeline with markers */}
          <div className="border-t border-border p-4">
            <div className="relative h-2 rounded-full bg-background">
              <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-primary" />
              {moments.map((m: any, i: number) => (
                <button
                  key={m.id || i}
                  onClick={() => handleJump(m.timestamp)}
                  className="absolute top-1/2 size-3 -translate-y-1/2 rounded-full ring-2 ring-background bg-primary hover:bg-primary-light transition-colors"
                  style={{ left: `${video.duration_seconds ? (m.timestamp / video.duration_seconds) * 100 : 0}%` }}
                  title={`${formatTime(m.timestamp)} — ${m.title}`}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="text-primary">00:00</span>
              <span>{video.duration_seconds ? `${Math.floor(video.duration_seconds / 60)}m` : "Processing..."}</span>
            </div>
          </div>
        </Panel>

        {/* Transcript timeline with live updates */}
        <Panel>
          <PanelHeader
            title="Transcript timeline"
            action={
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                {transcript?.segments?.length || 0} segments
              </span>
            }
          />
          {!transcript || !transcript.segments ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No transcript segments found.
            </div>
          ) : (
            <div className="divide-y divide-border/60 max-h-[500px] overflow-y-auto">
              {transcript.segments.map((segment: any, idx: number) => (
                <TranscriptRow
                  key={segment.id ?? idx}
                  segment={segment}
                  videoId={id}
                  onUpdateSuccess={refetchTranscript}
                />
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="space-y-6">
        {/* AI Summary */}
        <Panel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="font-display text-base font-semibold">AI summary</h3>
            </div>
            <AiBadge />
          </div>
          {summary ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {summary.short_abstract}
              </p>
              <div className="mt-4 border-t border-border pt-4">
                <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Key takeaways
                </div>
                <ul className="space-y-2 text-sm">
                  {summary.bullet_takeaways?.map((k: string, idx: number) => (
                    <li key={idx} className="flex gap-2 text-foreground">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" /> {k}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 border-t border-border pt-4">
                <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Comprehensive Synthesis
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {summary.comprehensive_synthesis}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No summary details generated yet.</p>
          )}
        </Panel>

        {/* Key moments */}
        <Panel>
          <PanelHeader title="Key moments" action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">{moments.length} found</span>} />
          <ul className="divide-y divide-border/60">
            {moments.map((m: any, i: number) => {
              const secs = typeof m.timestamp_seconds === "number"
                ? m.timestamp_seconds
                : (typeof m.timestamp === "number" ? m.timestamp : 0);
              const timeDisplay = typeof m.timestamp === "string" ? m.timestamp : formatTime(secs);
              const scoreVal = typeof m.importance_score === "number"
                ? (m.importance_score <= 1.0 ? Math.round(m.importance_score * 100) : Math.round(m.importance_score))
                : 85;

              return (
                <li key={m.id || i} className="flex flex-col gap-1.5 px-5 py-3 hover:bg-surface/60 transition-colors">
                  <div className="flex items-center gap-3">
                    <Clock className="size-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-sm font-semibold text-foreground">{m.title}</div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                        {timeDisplay} • Score {scoreVal}/100
                      </div>
                    </div>
                    <button
                      onClick={() => handleJump(secs)}
                      className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                    >
                      Jump
                    </button>
                  </div>
                  {(m.summary_text || m.description) ? (
                    <p className="text-xs text-muted-foreground pl-7 line-clamp-2 leading-relaxed">
                      {m.summary_text || m.description}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function TranscriptRow({
  segment,
  videoId,
  onUpdateSuccess,
}: {
  segment: any;
  videoId: string;
  onUpdateSuccess: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(segment.text);

  const editMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.put(`/videos/${videoId}/transcript`, {
        segment_id: segment.id,
        text: text,
      });
      return res.data;
    },
    onSuccess: () => {
      setIsEditing(false);
      onUpdateSuccess();
    },
    onError: (err: any) => {
      alert("Failed to save transcript segment: " + (err.message || err.toString()));
    },
  });

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3 items-start group/row">
      <div>
        <div className="text-sm font-semibold text-foreground">{segment.speaker || "Speaker"}</div>
        <div className="font-mono-tech text-[10px] uppercase tracking-widest text-primary font-bold">
          {formatTime(segment.start)}
        </div>
      </div>
      <div className="flex items-start justify-between gap-4 w-full">
        {isEditing ? (
          <div className="flex-1 flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="flex-1 rounded border border-border bg-surface px-2.5 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={() => editMutation.mutate()}
              disabled={editMutation.isPending}
              className="rounded bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setText(segment.text);
              }}
              className="rounded border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground leading-relaxed flex-1">{segment.text}</p>
            <button
              onClick={() => setIsEditing(true)}
              className="opacity-0 group-hover/row:opacity-100 rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] font-medium text-primary hover:bg-primary/10 transition-opacity whitespace-nowrap"
            >
              Edit
            </button>
          </>
        )}
      </div>
    </div>
  );
}

