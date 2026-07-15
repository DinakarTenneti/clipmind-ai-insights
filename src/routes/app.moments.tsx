import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";
import { Clock, Play, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/moments")({
  head: () => ({ meta: [{ title: "Key Moments — ClipMind AI" }] }),
  component: MomentsPage,
});

const moments = [
  { t: "00:42", label: "Introduction", score: 78, note: "Course context and lecture goals for the week." },
  { t: "04:22", label: "Backpropagation overview", score: 95, note: "Formal setup — loss at output, gradients propagated backwards.", primary: true },
  { t: "08:15", label: "Loss functions compared", score: 88, note: "Cross-entropy vs MSE and gradient magnitude implications." },
  { t: "12:40", label: "Gradient descent stability", score: 92, note: "Why learning-rate schedule dominates convergence.", primary: true },
  { t: "18:03", label: "Q&A session begins", score: 74, note: "First student question about batching order." },
  { t: "24:11", label: "Vanishing gradients", score: 90, note: "Diagnostic techniques and mitigation strategies." },
];

function MomentsPage() {
  return (
    <AppShell
      title="Key moments"
      subtitle="6 AI-detected moments in Intro to Neural Networks — Lecture 4"
    >
      {/* Timeline visual */}
      <Panel className="mb-6 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Interactive timeline
          </h3>
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
            58:22 total
          </span>
        </div>
        <div className="relative h-16">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-background" />
          {moments.map((m, i) => (
            <div
              key={i}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(i + 0.5) * (100 / moments.length)}%` }}
            >
              <div
                className={
                  "grid size-5 place-items-center rounded-full ring-4 ring-background " +
                  (m.primary ? "bg-primary shadow-glow" : "bg-muted-foreground")
                }
              >
                <div className="size-1.5 rounded-full bg-background" />
              </div>
              <div className="mt-2 whitespace-nowrap font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                {m.t}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* Moment cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {moments.map((m, i) => (
          <Panel key={i} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-primary" />
                  <span className="font-mono-tech text-xs font-semibold text-primary">{m.t}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold">{m.label}</h3>
              </div>
              <div className="text-right">
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Importance
                </div>
                <div className="font-display text-2xl font-bold text-primary">{m.score}</div>
              </div>
            </div>
            <p className="mt-3 flex gap-2 text-sm text-muted-foreground">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
              {m.note}
            </p>
            <div className="mt-4 flex gap-2">
              <button className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/25">
                <Play className="size-3" /> Jump to {m.t}
              </button>
              <button className="rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
                Preview
              </button>
            </div>
          </Panel>
        ))}
      </div>
    </AppShell>
  );
}
