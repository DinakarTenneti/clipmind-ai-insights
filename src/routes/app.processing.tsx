import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, ProgressBar } from "@/components/app-shell";
import { Cpu, Pause, X } from "lucide-react";

export const Route = createFileRoute("/app/processing")({
  head: () => ({ meta: [{ title: "AI Processing — ClipMind AI" }] }),
  component: ProcessingPage,
});

const jobs = [
  { title: "Q3 All-Hands Recording", stage: "Transcription", progress: 85, eta: "2m", model: "Whisper v2.0.4" },
  { title: "Intro to Neural Networks — Lecture 4", stage: "Moment detection", progress: 42, eta: "12m", model: "Moments v1.2" },
  { title: "Interview: David Heinemeier", stage: "Summarization", progress: 68, eta: "5m", model: "Summarizer v3.1" },
  { title: "Investor Briefing Q3", stage: "Queued", progress: 0, eta: "—", model: "—" },
];

function ProcessingPage() {
  return (
    <AppShell title="AI processing" subtitle="Live queue across transcription, moments, and summarization">
      <Panel>
        <PanelHeader
          title="Active jobs"
          action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">{jobs.length} in flight</span>}
        />
        <ul className="divide-y divide-border/60">
          {jobs.map((j) => (
            <li key={j.title} className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_10rem_10rem_auto] sm:items-center">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">{j.title}</div>
                <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  <Cpu className="size-3 text-primary" /> {j.model}
                </div>
              </div>
              <div>
                <div className="mb-1 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                  {j.stage} • {j.progress}%
                </div>
                <ProgressBar value={j.progress} />
              </div>
              <div className="text-xs text-muted-foreground">ETA {j.eta}</div>
              <div className="flex gap-1">
                <button className="grid size-8 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground hover:text-foreground" aria-label="Pause">
                  <Pause className="size-3.5" />
                </button>
                <button className="grid size-8 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground hover:text-destructive" aria-label="Cancel">
                  <X className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </AppShell>
  );
}
