import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard } from "@/components/app-shell";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — ClipMind AI" }] }),
  component: AnalyticsPage,
});

const monthly = [12, 18, 15, 22, 28, 24, 30, 35, 32, 40, 44, 48];
const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const topVideos = [
  { title: "Intro to Neural Networks — Lecture 4", views: 1284, dur: "58:22" },
  { title: "Q3 All-Hands Recording", views: 892, dur: "42:18" },
  { title: "Podcast: Future of AI Tooling", views: 741, dur: "1:12:40" },
  { title: "Design Feedback Workshop", views: 512, dur: "58:32" },
  { title: "User Interview #08", views: 328, dur: "45:10" },
];

function AnalyticsPage() {
  return (
    <AppShell title="Analytics" subtitle="Platform usage and AI processing insights">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Videos uploaded (30d)" value="42" delta="↑ 18%" />
        <StatCard label="Avg processing time" value="4m 12s" delta="↓ 22%" />
        <StatCard label="Summaries generated" value="94" delta="↑ 12" />
        <StatCard label="Storage used" value="128 GB" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader title="Monthly uploads" action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">2026</span>} />
          <div className="grid h-64 grid-cols-12 items-end gap-2 px-5 py-6">
            {monthly.map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-primary/40 to-primary"
                    style={{ height: `${(v / 50) * 100}%` }}
                  />
                </div>
                <span className="font-mono-tech text-[10px] text-muted-foreground">{months[i]}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <PanelHeader title="Processing mix" />
          <div className="mt-4 space-y-4">
            {[
              { label: "Transcription", value: 62 },
              { label: "Summarization", value: 24 },
              { label: "Moment detection", value: 14 },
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

        <Panel className="xl:col-span-3">
          <PanelHeader title="Most viewed videos" />
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-3">Video</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3 text-right">Views</th>
              </tr>
            </thead>
            <tbody>
              {topVideos.map((v) => (
                <tr key={v.title} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                  <td className="truncate px-5 py-3 font-medium">{v.title}</td>
                  <td className="px-5 py-3 font-mono-tech text-xs text-muted-foreground">{v.dur}</td>
                  <td className="px-5 py-3 text-right font-mono-tech text-primary">{v.views.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </AppShell>
  );
}
