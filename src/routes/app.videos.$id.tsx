import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, AiBadge } from "@/components/app-shell";
import { Play, FileText, Sparkles, Clock, Download, Share2, AlertCircle, Search, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useState, useRef, useEffect } from "react";
import { HighlightText } from "@/components/highlight-text";
import { z } from "zod";

const videoSearchSchema = z.object({
  t: z.coerce.number().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/app/videos/$id")({
  validateSearch: (search) => videoSearchSchema.parse(search),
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
  const searchParams = Route.useSearch();
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.q || "");
  const [jumpTimestamp, setJumpTimestamp] = useState<number | undefined>(searchParams.t);

  useEffect(() => {
    if (searchParams.q !== undefined) {
      setSearchQuery(searchParams.q);
    }
  }, [searchParams.q]);

  useEffect(() => {
    if (searchParams.t !== undefined) {
      setJumpTimestamp(searchParams.t);
    }
  }, [searchParams.t]);

  const handleJumpToTimestamp = (seconds: number) => {
    setJumpTimestamp(seconds);
  };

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
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      onJumpToTimestamp={handleJumpToTimestamp}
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
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          jumpTimestamp={jumpTimestamp}
          onJumpToTimestamp={handleJumpToTimestamp}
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
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  jumpTimestamp?: number;
  onJumpToTimestamp: (secs: number) => void;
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
  searchQuery,
  setSearchQuery,
  jumpTimestamp,
  onJumpToTimestamp,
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
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const transcriptRowRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const isAudio = video?.video_url?.toLowerCase().split("?")[0].endsWith(".mp3");

  useEffect(() => {
    if (video?.duration_seconds) {
      setDuration(video.duration_seconds);
    }
  }, [video?.duration_seconds]);

  useEffect(() => {
    if (typeof jumpTimestamp === "number" && videoRef.current) {
      videoRef.current.currentTime = jumpTimestamp;
      setCurrentTime(jumpTimestamp);
      videoRef.current.play().catch(() => {});
    }
  }, [jumpTimestamp]);

  useEffect(() => {
    if (!searchQuery.trim() || !transcript?.segments) return;
    const lowerQ = searchQuery.toLowerCase().trim();
    const matchIdx = transcript.segments.findIndex(
      (s: any) =>
        s.text?.toLowerCase().includes(lowerQ) ||
        s.speaker?.toLowerCase().includes(lowerQ)
    );
    if (matchIdx !== -1 && transcriptRowRefs.current[matchIdx]) {
      transcriptRowRefs.current[matchIdx]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [searchQuery, transcript?.segments]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || video?.duration_seconds || 0);
      if (typeof jumpTimestamp === "number" && jumpTimestamp > 0) {
        videoRef.current.currentTime = jumpTimestamp;
        setCurrentTime(jumpTimestamp);
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs)) return "00:00";
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleJump = (secs: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = secs;
      setCurrentTime(secs);
      videoRef.current.play().catch(() => {});
    }
    if (onJumpToTimestamp) {
      onJumpToTimestamp(secs);
    }
  };

  const getTimestampForTakeaway = (takeawayText: string): number => {
    if (!takeawayText) return 0;
    const match = takeawayText.match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})/);
    if (match) {
      const hours = match[1] ? parseInt(match[1], 10) : 0;
      const mins = parseInt(match[2], 10);
      const secs = parseInt(match[3], 10);
      return hours * 3600 + mins * 60 + secs;
    }
    if (transcript?.segments) {
      const words = takeawayText.toLowerCase().replace(/[^\w\s]/g, "").split(/\s+/).filter((w) => w.length > 3);
      let bestMatch = transcript.segments[0];
      let maxHits = 0;
      for (const seg of transcript.segments) {
        const segText = seg.text.toLowerCase();
        const hits = words.reduce((acc, w) => acc + (segText.includes(w) ? 1 : 0), 0);
        if (hits > maxHits) {
          maxHits = hits;
          bestMatch = seg;
        }
      }
      if (maxHits > 0) return bestMatch.start;
    }
    return 0;
  };

  const totalDuration = duration || video?.duration_seconds || 0;
  const progressPercent = totalDuration > 0 ? Math.min(100, Math.max(0, (currentTime / totalDuration) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr] animate-fade-in">
      <div className="space-y-6">
        {/* Player */}
        <Panel className="overflow-hidden">
          <div className="relative aspect-video bg-background">
            {video?.video_url ? (
              isAudio ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-surface/20 p-8 border border-border/40 rounded-t-2xl">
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
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    className="w-full max-w-md"
                  />
                  <span className="mt-4 text-xs text-muted-foreground font-mono-tech uppercase tracking-widest">Audio Track Active</span>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  src={
                    video?.video_url
                      ? video.video_url.startsWith("http")
                        ? video.video_url
                        : `http://127.0.0.1:8000${video.video_url}`
                      : "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                  }
                  controls
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  className="w-full h-full object-contain"
                />
              )
            ) : (
              <video
                ref={videoRef}
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
                controls
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          {/* Timeline with markers */}
          <div className="border-t border-border p-4">
            <div className="relative flex items-center h-4 group cursor-pointer">
              <div className="absolute inset-x-0 h-2 rounded-full bg-background overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-75 ease-out rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {moments.map((m: any, i: number) => (
                <button
                  key={m.id || i}
                  onClick={() => handleJump(m.timestamp)}
                  className="absolute z-10 top-1/2 size-3 -translate-y-1/2 rounded-full ring-2 ring-background bg-primary hover:bg-primary-light transition-colors shadow-sm"
                  style={{ left: `${totalDuration ? (m.timestamp / totalDuration) * 100 : 0}%` }}
                  title={`${formatTime(m.timestamp)} — ${m.title}`}
                />
              ))}
              <input
                type="range"
                min={0}
                max={totalDuration || 100}
                step="0.1"
                value={currentTime}
                onChange={handleSeek}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              />
            </div>
            <div className="mt-2 flex justify-between font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="text-primary">{formatTime(currentTime)}</span>
              <span>{totalDuration ? formatTime(totalDuration) : "Processing..."}</span>
            </div>
          </div>
        </Panel>

        {/* Transcript timeline with live updates */}
        <Panel>
          <PanelHeader
            title="Transcript timeline"
            action={
              <div className="flex items-center gap-3">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search transcript..."
                    className="w-44 rounded-full border border-border bg-surface/80 py-1 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  {transcript?.segments?.length || 0} segments
                </span>
              </div>
            }
          />
          {!transcript || !transcript.segments ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No transcript segments found.
            </div>
          ) : (
            <div className="divide-y divide-border/60 max-h-[500px] overflow-y-auto">
              {transcript.segments.map((segment: any, idx: number) => (
                <div key={segment.id ?? idx} ref={(el) => { transcriptRowRefs.current[idx] = el; }}>
                  <TranscriptRow
                    segment={segment}
                    videoId={id}
                    searchQuery={searchQuery}
                    currentTime={currentTime}
                    onJumpTo={handleJump}
                    onUpdateSuccess={refetchTranscript}
                  />
                </div>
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
                <HighlightText text={summary.short_abstract} query={searchQuery} />
              </p>
              <div className="mt-4 border-t border-border pt-4">
                <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Key takeaways
                </div>
                <ul className="space-y-2 text-sm">
                  {summary.bullet_takeaways?.map((k: string, idx: number) => {
                    const takeawayTime = getTimestampForTakeaway(k);
                    return (
                      <li
                        key={idx}
                        onClick={() => handleJump(takeawayTime)}
                        className="flex gap-2 text-foreground cursor-pointer hover:bg-surface/80 p-1.5 rounded transition-colors group"
                        title={`Click to jump to timestamp ${formatTime(takeawayTime)}`}
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary group-hover:scale-125 transition-transform" />
                        <span>
                          <HighlightText text={k} query={searchQuery} />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="mt-4 border-t border-border pt-4">
                <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Comprehensive Synthesis
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <HighlightText text={summary.comprehensive_synthesis} query={searchQuery} />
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
                      <div className="truncate text-sm font-semibold text-foreground">
                        <HighlightText text={m.title} query={searchQuery} />
                      </div>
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
                      <HighlightText text={m.summary_text || m.description} query={searchQuery} />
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
  searchQuery,
  currentTime,
  onJumpTo,
  onUpdateSuccess,
}: {
  segment: any;
  videoId: string;
  searchQuery: string;
  currentTime: number;
  onJumpTo: (secs: number) => void;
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

  const isActive = currentTime >= segment.start && (segment.end ? currentTime <= segment.end : currentTime <= segment.start + 5);
  const isMatched = Boolean(searchQuery.trim() && segment.text?.toLowerCase().includes(searchQuery.toLowerCase().trim()));

  return (
    <div
      onClick={() => !isEditing && onJumpTo(segment.start)}
      className={`grid grid-cols-[7rem_1fr] gap-4 px-5 py-3 items-start group/row cursor-pointer transition-colors ${
        isActive
          ? "bg-primary/10 border-l-4 border-primary"
          : isMatched
          ? "bg-purple-600/10 border-l-2 border-purple-400"
          : "hover:bg-surface/60"
      }`}
    >
      <div>
        <div className="text-sm font-semibold text-foreground">
          <HighlightText text={segment.speaker || "Speaker"} query={searchQuery} />
        </div>
        <div className="font-mono-tech text-[10px] uppercase tracking-widest text-primary font-bold hover:underline">
          {formatTime(segment.start)}
        </div>
      </div>
      <div className="flex items-start justify-between gap-4 w-full">
        {isEditing ? (
          <div className="flex-1 flex gap-2" onClick={(e) => e.stopPropagation()}>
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
            <p className="text-sm text-muted-foreground leading-relaxed flex-1">
              <HighlightText text={segment.text} query={searchQuery} />
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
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


