import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard, AiBadge, ProgressBar } from "@/components/app-shell";
import { Upload, Play, ArrowUpRight, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "Dashboard — ClipMind AI" }],
  }),
  component: Dashboard,
});

const queue = [
  { title: "Q3 All-Hands Recording", stage: "Transcription", progress: 85, eta: "2m left" },
  { title: "Intro to Neural Networks — Lecture 4", stage: "Analyzing moments", progress: 42, eta: "12m left" },
  { title: "Interview: David Heinemeier", stage: "Summarizing", progress: 68, eta: "5m left" },
];

const summaries = [
  { title: "Product Strategy Sync", duration: "14:20", when: "3 days ago" },
  { title: "User Interview #08 — Onboarding friction", duration: "45:10", when: "1 week ago" },
  { title: "Design Feedback Workshop", duration: "58:32", when: "2 weeks ago" },
];

const usage = [40, 55, 30, 80, 95, 50, 65, 72, 88, 60, 45, 78];

function Dashboard() {
  return (
    <AppShell
      title="Overview"
      subtitle="Welcome back, Alex. Your videos are ready."
      actions={
        <Link
          to="/app/upload"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
        >
          <Upload className="size-4" /> New video
        </Link>
      }
    >
      <div className="space-y-8">
        {/* Stat grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Videos processed" value="128" delta="↑ 12 this week" />
          <StatCard label="Hours transcribed" value="42.5" delta="↑ 4.8h this week" />
          <StatCard label="AI summaries" value="94" delta="↑ 9 this week" />
          <StatCard label="Credits remaining" value="1.2k" accent />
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
              <div className="divide-y divide-border/60">
                {queue.map((item) => (
                  <div key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_9rem_auto]">
                    <div className="grid size-11 shrink-0 place-items-center rounded border border-border bg-background">
                      <Play className="size-4 text-primary" />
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
            </Panel>

            <Panel>
              <PanelHeader title="Usage — last 12 weeks" />
              <div className="flex h-48 items-end gap-1.5 px-5 py-6">
                {usage.map((v, i) => (
                  <div key={i} className="flex-1">
                    <div
                      className={
                        "w-full rounded-t " +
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
                  <Link to="/app/summaries" className="font-mono-tech text-[10px] uppercase tracking-widest text-primary hover:underline">
                    View all
                  </Link>
                }
              />
              <div className="divide-y divide-border/60">
                {summaries.map((s) => (
                  <Link
                    key={s.title}
                    to="/app/videos/$id"
                    params={{ id: "demo" }}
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
            </Panel>

            <Panel className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <h3 className="font-display text-sm font-semibold">AI activity today</h3>
              </div>
              <ul className="space-y-3 text-sm">
                {[
                  { t: "09:24", body: "Summarized Q3 All-Hands (12 min saved)" },
                  { t: "08:51", body: "Flagged 4 action items in Lecture 04" },
                  { t: "08:12", body: "Transcript ready: User Interview #08" },
                ].map((a) => (
                  <li key={a.t} className="flex gap-3">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                      {a.t}
                    </span>
                    <span className="text-muted-foreground">{a.body}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
