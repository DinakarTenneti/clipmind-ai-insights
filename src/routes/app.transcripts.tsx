import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, Panel } from "@/components/app-shell";
import { Search, Copy, Download, AlertCircle, Cpu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useEffect, useState } from "react";
import { HighlightText } from "@/components/highlight-text";
import { resolveTranscriptSegments } from "@/lib/transcript-utils";
import { z } from "zod";

const transcriptSearchSchema = z.object({
  videoId: z.string().optional(),
});

export const Route = createFileRoute("/app/transcripts")({
  validateSearch: (search) => transcriptSearchSchema.parse(search),
  head: () => ({ meta: [{ title: "Transcript — ClipMind AI" }] }),
  component: TranscriptPageWrapper,
});

function TranscriptPageWrapper() {
  return (
    <ErrorBoundary>
      <TranscriptPage />
    </ErrorBoundary>
  );
}

function TranscriptPage() {
  const { videoId } = Route.useSearch();
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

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

  // Fetch video details to inspect completion status
  const { data: videoData, isLoading: isVideoLoading } = useQuery({
    queryKey: ["video-details", activeVideoId],
    queryFn: async () => {
      if (!activeVideoId) return null;
      const res = await apiClient.get(`/videos/${activeVideoId}`);
      return res.data;
    },
    enabled: !!activeVideoId,
  });

  // Enable query only when video is fully ready to prevent 404 errors
  const { data: transcriptData, isLoading: isTranscriptLoading, error } = useQuery({
    queryKey: ["video-transcript", activeVideoId],
    queryFn: async () => {
      if (!activeVideoId) return null;
      const res = await apiClient.get(`/videos/${activeVideoId}/transcript`);
      return res.data;
    },
    enabled: !!activeVideoId && (videoData?.status === "ready" || videoData?.status === "completed"),
  });

  if (error) {
    throw error;
  }

  const isLoading = isVideoLoading || (isTranscriptLoading && (videoData?.status === "ready" || videoData?.status === "completed"));
  const isProcessing = videoData && videoData.status !== "ready" && videoData.status !== "completed";

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  const resolvedSegments = resolveTranscriptSegments(videoData);
  const activeSegmentsList =
    transcriptData?.segments && transcriptData.segments.length > 0
      ? transcriptData.segments
      : resolvedSegments;

  const rawText =
    transcriptData?.raw_text_compiled || activeSegmentsList.map((s: any) => s.text).join(" ");

  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;

  const filteredSegments = activeSegmentsList.filter((s: any) =>
    s.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Extract speaker stats
  const speakerStats = activeSegmentsList.reduce((acc: Record<string, number>, curr: any) => {
    const spk = curr.speaker || "Speaker 1";
    acc[spk] = (acc[spk] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalSegments = activeSegmentsList.length || 1;
  const speakerList = Object.entries(speakerStats).map(([name, count]) => ({
    name,
    pct: Math.round(((count as number) / totalSegments) * 100),
  }));

  const highlightTerms = searchQuery ? [searchQuery] : ["chain rule", "backpropagation", "gradient"];

  const navigate = useNavigate();

  return (
    <AppShell
      title="Transcript"
      subtitle={transcriptData ? `Model Engine: ${transcriptData.whisper_model || "Whisper"}` : "Transcription Timeline Workspace"}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      actions={
        <>
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
            <Copy className="size-4" /> Copy
          </button>
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
            <Download className="size-4" /> Export
          </button>
        </>
      }
    >
      {!activeVideoId ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <AlertCircle className="size-8 text-muted-foreground animate-pulse" />
          <h3 className="mt-4 text-sm font-semibold text-foreground">No active transcript selection</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs">
            Please navigate to the video library or upload a new media file to view dynamic transcript records.
          </p>
        </div>
      ) : isLoading ? (
        <TranscriptPageSkeleton />
      ) : isProcessing ? (
        <div className="flex flex-col items-center justify-center p-12 text-center h-[50dvh]">
          <Cpu className="size-8 text-primary animate-spin" />
          <h3 className="mt-4 text-sm font-semibold text-foreground">AI transcription in progress</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs">
            We are transcribing this video. Insights will display automatically once processing completes.
          </p>
        </div>
      ) : !transcriptData ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <AlertCircle className="size-8 text-muted-foreground" />
          <h3 className="mt-4 text-sm font-semibold text-foreground">Transcript not available</h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-xs">
            The transcript document could not be loaded. Please ensure processing completed successfully.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_16rem]">
          <Panel>
            {/* Search bar */}
            <div className="flex items-center gap-3 border-b border-border p-4">
              <Search className="size-4 text-muted-foreground" />
              <input
                placeholder="Search within transcript…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
              />
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                {wordCount.toLocaleString()} words
              </span>
            </div>
            <div className="max-h-[70dvh] divide-y divide-border/50 overflow-y-auto">
              {filteredSegments.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No matching transcript rows found.
                </div>
              ) : (
                filteredSegments.map((r: any, i: number) => (
                  <div
                    key={i}
                    onClick={() =>
                      navigate({
                        to: `/app/videos/${activeVideoId}` as any,
                        search: { t: r.start, q: searchQuery.trim() } as any,
                      })
                    }
                    className="grid grid-cols-[8rem_1fr] gap-4 px-5 py-4 hover:bg-surface/60 cursor-pointer transition-colors group"
                  >
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        <HighlightText text={r.speaker || `Speaker ${r.id}`} query={searchQuery} />
                      </div>
                      <button className="font-mono-tech text-[10px] uppercase tracking-widest text-primary hover:underline">
                        {formatTime(r.start)} - {formatTime(r.end)}
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      <HighlightText text={r.text} query={searchQuery} />
                    </p>
                  </div>
                ))
              )}
            </div>
          </Panel>

          {/* Speaker legend */}
          <div className="space-y-6">
            <Panel className="p-5">
              <h3 className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Speakers
              </h3>
              <ul className="space-y-2 text-sm">
                {speakerList.map((s, idx) => (
                  <li key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className={`size-2 rounded-full ${idx === 0 ? "bg-primary" : "bg-chart-2"}`} /> {s.name}
                    </span>
                    <span className="font-mono-tech text-[10px] text-muted-foreground">{s.pct}%</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel className="p-5">
              <h3 className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Detected keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {["backpropagation", "chain rule", "gradient", "loss function", "cross-entropy", "layer", "batch"].map((k) => (
                  <span key={k} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    {k}
                  </span>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function highlight(text: string, terms: string[]) {
  const parts: React.ReactNode[] = [text];
  terms.forEach((term) => {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (typeof p !== "string") continue;
      const idx = p.toLowerCase().indexOf(term.toLowerCase());
      if (idx === -1) continue;
      const before = p.slice(0, idx);
      const match = p.slice(idx, idx + term.length);
      const after = p.slice(idx + term.length);
      parts.splice(i, 1, before, <mark key={`${term}-${i}`} className="rounded bg-primary/20 px-1 text-primary">{match}</mark>, after);
      i += 2;
    }
  });
  return parts;
}

function TranscriptPageSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_16rem] animate-pulse">
      <Panel className="space-y-4 p-4">
        <div className="h-10 bg-primary/10 rounded w-full" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="grid grid-cols-[8rem_1fr] gap-4 py-4">
            <div className="space-y-2">
              <div className="h-4 bg-primary/10 rounded w-3/4" />
              <div className="h-3 bg-primary/10 rounded w-1/2" />
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-primary/10 rounded w-full" />
              <div className="h-4 bg-primary/10 rounded w-5/6" />
            </div>
          </div>
        ))}
      </Panel>
      <div className="space-y-6">
        <Panel className="p-5 space-y-4">
          <div className="h-4 bg-primary/10 rounded w-1/2" />
          <div className="space-y-2">
            <div className="h-3 bg-primary/10 rounded w-full" />
            <div className="h-3 bg-primary/10 rounded w-3/4" />
          </div>
        </Panel>
      </div>
    </div>
  );
}
