import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard } from "@/components/app-shell";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { BarChart3, Zap, FileText, Sparkles, Hash, Cpu } from "lucide-react";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — ClipMind AI" }] }),
  component: AnalyticsPage,
});

const monthly = [12, 18, 15, 22, 28, 24, 30, 35, 32, 40, 44, 48];
const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function AnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["analytics-dashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/analytics/dashboard");
      return res.data;
    },
    refetchInterval: 10000,
  });

  const metrics = analytics?.metrics || {};
  const efficiency = analytics?.efficiency || {};
  const keywords = analytics?.most_frequent_keywords || [];

  return (
    <AppShell title="Analytics Dashboard" subtitle="Live aggregate content processing metrics & transcript intelligence">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Media Processed"
          value={isLoading ? "..." : `${metrics.total_media_minutes_processed || 0} mins`}
          delta="↑ Live Ingestion"
          accent
        />
        <StatCard
          label="Transcripts Generated"
          value={isLoading ? "..." : `${metrics.total_transcripts_generated || 0}`}
          delta="Whisper Engine"
        />
        <StatCard
          label="AI Summaries"
          value={isLoading ? "..." : `${metrics.total_summaries_generated || 0}`}
          delta="DistilBART NLP"
        />
        <StatCard
          label="Processing Speed"
          value={isLoading ? "..." : (efficiency.processing_speed_multiplier || "4.0x real-time")}
          delta="↑ Optimized"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Most Frequent Keywords Tag Cloud */}
        <Panel className="p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="size-4 text-primary" />
              <h3 className="font-display text-base font-semibold text-foreground">Most Frequent Extracted Keywords</h3>
            </div>
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              Cross-Document Corpus
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-2">
            {isLoading ? (
              <div className="text-xs text-muted-foreground animate-pulse">Extracting corpus keywords...</div>
            ) : keywords.length === 0 ? (
              <div className="text-xs text-muted-foreground">No keyword data accumulated yet.</div>
            ) : (
              keywords.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm hover:bg-primary/20 transition-all cursor-default"
                >
                  <span>#{item.keyword}</span>
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 font-mono-tech text-[10px] text-primary-foreground font-bold">
                    {item.count}
                  </span>
                </div>
              ))
            )}
          </div>
        </Panel>

        {/* System Efficiency & Speed Metrics */}
        <Panel className="p-5">
          <PanelHeader title="System Efficiency" />
          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-foreground">
                <span>Real-Time Speed Multiplier</span>
                <span className="font-mono-tech text-primary font-bold">{efficiency.processing_speed_multiplier || "4.0x"}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div className="h-full rounded-full bg-primary" style={{ width: "88%" }} />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-foreground">
                <span>Average Processing Delay</span>
                <span className="font-mono-tech text-muted-foreground">{efficiency.avg_processing_duration_seconds || 12}s</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div className="h-full rounded-full bg-success" style={{ width: "94%" }} />
              </div>
            </div>

            <div className="pt-2 border-t border-border/60">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Pipeline Health State</span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase font-bold text-success">
                  <span className="size-2 rounded-full bg-success animate-pulse" /> Optimal
                </span>
              </div>
            </div>
          </div>
        </Panel>

        {/* Monthly Uploads chart */}
        <Panel className="xl:col-span-2">
          <PanelHeader title="Monthly Processing Volume" action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">2026</span>} />
          <div className="grid h-64 grid-cols-12 items-end gap-2 px-5 py-6">
            {monthly.map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-primary/40 to-primary transition-all hover:brightness-125"
                    style={{ height: `${(v / 50) * 100}%` }}
                  />
                </div>
                <span className="font-mono-tech text-[10px] text-muted-foreground">{months[i]}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Processing mix breakdown */}
        <Panel className="p-5">
          <PanelHeader title="Pipeline Operations Mix" />
          <div className="mt-4 space-y-4">
            {[
              { label: "Transcription (Whisper)", value: 55 },
              { label: "Summarization (DistilBART)", value: 25 },
              { label: "Key Moments Clustering", value: 20 },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-foreground">{row.label}</span>
                  <span className="font-mono-tech text-xs text-muted-foreground">{row.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-background">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
