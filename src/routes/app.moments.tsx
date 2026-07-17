import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";
import { Clock, Play, Sparkles, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useEffect, useState } from "react";
import { z } from "zod";

const momentsSearchSchema = z.object({
  videoId: z.string().optional(),
});

export const Route = createFileRoute("/app/moments")({
  validateSearch: (search) => momentsSearchSchema.parse(search),
  head: () => ({ meta: [{ title: "Key Moments — ClipMind AI" }] }),
  component: MomentsPageWrapper,
});

function MomentsPageWrapper() {
  return (
    <ErrorBoundary>
      <MomentsPage />
    </ErrorBoundary>
  );
}

interface KeyMoment {
  id: string;
  video_id: string;
  timestamp: number;
  title: string;
  description: string;
  importance_score: number;
}

function MomentsPage() {
  const { videoId } = Route.useSearch();
  const navigate = useNavigate();
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (videoId) {
      setActiveVideoId(videoId);
    } else {
      const cached = localStorage.getItem("latest_upload_id");
      if (cached) {
        setActiveVideoId(cached);
      }
    }
  }, [videoId]);

  const { data: moments = [], isLoading, error } = useQuery<KeyMoment[]>({
    queryKey: ["video-moments", activeVideoId],
    queryFn: async () => {
      if (!activeVideoId) return [];
      const res = await apiClient.get(`/videos/${activeVideoId}/moments`);
      return res.data;
    },
    enabled: !!activeVideoId,
  });

  if (error) {
    throw error;
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getImportanceBadge = (score: number) => {
    if (score >= 0.9) {
      return "bg-primary/10 text-primary border border-primary/20";
    }
    if (score >= 0.8) {
      return "bg-secondary/10 text-secondary border border-secondary/20";
    }
    return "bg-surface text-muted-foreground border border-border";
  };

  const handleSeek = (timestamp: number) => {
    console.log(`Scrubbing video timeline to: ${timestamp} seconds`);
    navigate({
      to: `/app/videos/${activeVideoId}`,
      search: (prev: any) => ({ ...prev, t: timestamp }),
    });
  };

  return (
    <AppShell
      title="Key moments"
      subtitle={activeVideoId ? `${moments.length} AI-detected moments` : "Key Moments Timeline"}
    >
      {!activeVideoId ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <AlertCircle className="size-8 text-muted-foreground animate-pulse" />
          <h3 className="mt-4 text-sm font-semibold text-foreground">No active moments selection</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs">
            Please navigate to the video library or upload a new media file to view dynamic key moments.
          </p>
        </div>
      ) : isLoading ? (
        <MomentsPageSkeleton />
      ) : moments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <AlertCircle className="size-8 text-muted-foreground" />
          <h3 className="mt-4 text-sm font-semibold text-foreground">No moments found</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs">
            The background AI task might still be running. Check the processing queue to monitor state progress.
          </p>
        </div>
      ) : (
        <>
          {/* Timeline visual */}
          <Panel className="mb-6 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Interactive timeline
              </h3>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                {moments.length} markers total
              </span>
            </div>
            <div className="relative h-16">
              <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-background" />
              {moments.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => handleSeek(m.timestamp)}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                  style={{ left: `${(i + 0.5) * (100 / moments.length)}%` }}
                >
                  <div
                    className={
                      "grid size-6 place-items-center rounded-full ring-4 ring-background transition-all group-hover:scale-110 " +
                      (m.importance_score >= 0.9 ? "bg-primary shadow-glow" : "bg-muted-foreground")
                    }
                  >
                    <div className="size-1.5 rounded-full bg-background" />
                  </div>
                  <div className="mt-2 whitespace-nowrap font-mono-tech text-[9px] uppercase tracking-widest text-primary font-bold group-hover:underline">
                    {formatTime(m.timestamp)}
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          {/* Moment cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {moments.map((m) => (
              <Panel key={m.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-primary animate-pulse" />
                        <span className="font-mono-tech text-xs font-semibold text-primary">{formatTime(m.timestamp)}</span>
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold text-foreground leading-snug">{m.title}</h3>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-widest ${getImportanceBadge(m.importance_score)}`}>
                        Score {Math.round(m.importance_score * 100)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 flex gap-2 text-sm text-muted-foreground">
                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    {m.description}
                  </p>
                </div>
                <div className="mt-5 flex gap-2 pt-2 border-t border-border/40">
                  <button
                    onClick={() => handleSeek(m.timestamp)}
                    className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/25 transition-colors"
                  >
                    <Play className="size-3" /> Seek to {formatTime(m.timestamp)}
                  </button>
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}

function MomentsPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <Panel className="p-6 h-32 flex flex-col justify-between">
        <div className="h-4 bg-primary/10 rounded w-1/4" />
        <div className="h-2 bg-primary/10 rounded w-full" />
      </Panel>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Panel key={i} className="p-5 space-y-4">
            <div className="flex justify-between">
              <div className="h-4 bg-primary/10 rounded w-1/3" />
              <div className="h-4 bg-primary/10 rounded w-12" />
            </div>
            <div className="h-10 bg-primary/10 rounded w-full" />
            <div className="h-8 bg-primary/10 rounded w-1/4" />
          </Panel>
        ))}
      </div>
    </div>
  );
}
