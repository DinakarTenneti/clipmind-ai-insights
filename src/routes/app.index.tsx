import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard, AiBadge, ProgressBar } from "@/components/app-shell";
import { Upload, Play, ArrowUpRight, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "Dashboard — ClipMind AI" }],
  }),
  component: DashboardWrapper,
});

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-surface/30 border border-border/50 p-5 flex flex-col justify-between animate-pulse">
            <div className="h-3.5 w-24 bg-primary/10 rounded" />
            <div className="h-8 w-16 bg-primary/10 rounded mt-2" />
            <div className="h-3 w-28 bg-primary/10 rounded mt-2" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="h-64 rounded-2xl bg-surface/20 border border-border/50 animate-pulse" />
          <div className="h-48 rounded-2xl bg-surface/20 border border-border/50 animate-pulse" />
        </div>
        <div className="space-y-6">
          <div className="h-80 rounded-2xl bg-surface/20 border border-border/50 animate-pulse" />
          <div className="h-40 rounded-2xl bg-surface/20 border border-border/50 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function DashboardWrapper() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: async () => {
      const res = await apiClient.get("/analytics/overview");
      return res.data;
    },
  });

  return (
    <AppShell
      title="Overview"
      subtitle="Welcome back. Your videos are ready."
      actions={
        <Link
          to="/app/upload"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
        >
          <Upload className="size-4" /> New video
        </Link>
      }
    >
      <ErrorBoundary onRetry={refetch}>
        <DashboardInner data={data} isLoading={isLoading} error={error} />
      </ErrorBoundary>
    </AppShell>
  );
}

interface DashboardInnerProps {
  data: any;
  isLoading: boolean;
  error: any;
}

function DashboardInner({ data, isLoading, error }: DashboardInnerProps) {
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    throw error;
  }

  const { stats, queue = [], usage = [], recent_summaries = [], ai_activity = [] } = data || {};

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Videos processed" value={stats.videos_processed || "0"} delta="↑ active now" />
        <StatCard label="Hours transcribed" value={stats.hours_transcribed || "0"} delta="↑ accumulated total" />
        <StatCard label="AI summaries" value={stats.ai_summaries || "0"} delta="↑ active insights" />
        <StatCard label="Credits remaining" value={stats.credits_remaining || "0"} accent />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Queue + activity */}
        <div className="space-y-6 xl:col-span-2">
          <Panel>
            <PanelHeader
              title="Processing queue"
              action={
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  {queue.length} active
                </span>
              }
            />
            {queue.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No active videos in the processing queue.
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {queue.map((item: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_9rem_auto]">
                    <div className="grid size-11 shrink-0 place-items-center rounded border border-border bg-background">
                      <Play className="size-4 text-primary animate-pulse" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">{item.title}</div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                        {item.stage} • {item.progress}%
                      </div>
                    </div>
                    <div className="hidden sm:block">
                      <ProgressBar value={item.progress} />
                    </div>
                    <div className="text-xs text-muted-foreground">{item.eta}</div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Usage — last 12 weeks" />
            <div className="flex h-48 items-end gap-1.5 px-5 py-6">
              {usage.map((v: number, i: number) => (
                <div key={i} className="flex-1">
                  <div
                    className={
                      "w-full rounded-t transition-all duration-500 " +
                      (v > 80 ? "bg-primary" : v > 60 ? "bg-primary/60" : "bg-primary/25")
                    }
                    style={{ height: `${v}%` }}
                  />
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Recent + activity feed */}
        <div className="space-y-6">
          <Panel>
            <PanelHeader
              title="Recent summaries"
              action={
                <Link to="/app/library" className="font-mono-tech text-[10px] uppercase tracking-widest text-primary hover:underline">
                  View all
                </Link>
              }
            />
            {recent_summaries.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No summaries generated yet.
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {recent_summaries.map((s: any) => (
                  <Link
                    key={s.id}
                    to="/app/videos/$id"
                    params={{ id: s.id }}
                    className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-surface/60"
                  >
                    <div className="grid aspect-video w-20 shrink-0 place-items-center rounded border border-border bg-background text-primary">
                      <Play className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                        {s.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                        {s.duration} • {s.when}
                      </div>
                      <div className="mt-2"><AiBadge /></div>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            )}
          </Panel>

          <Panel className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="font-display text-sm font-semibold">AI activity today</h3>
            </div>
            {ai_activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {ai_activity.map((a: any, idx: number) => (
                  <li key={idx} className="flex gap-3">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                      {a.t}
                    </span>
                    <span className="text-muted-foreground">{a.body}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

