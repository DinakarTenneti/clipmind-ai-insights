import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, AiBadge } from "@/components/app-shell";
import { Play, FileText, Sparkles, Clock, Download, Share2 } from "lucide-react";

export const Route = createFileRoute("/app/videos/$id")({
  head: () => ({ meta: [{ title: "Video — ClipMind AI" }] }),
  component: VideoDetail,
});

const moments = [
  { t: "00:42", label: "Introduction", score: 78 },
  { t: "04:22", label: "Backprop overview", score: 95, primary: true },
  { t: "08:15", label: "Loss functions", score: 88 },
  { t: "12:40", label: "Gradient descent", score: 92, primary: true },
  { t: "18:03", label: "Q&A begins", score: 74 },
];

const transcriptPreview = [
  { s: "Speaker 1", t: "00:04", text: "Alright everyone, welcome back to lecture four." },
  { s: "Speaker 1", t: "00:22", text: "Today we're covering the mechanics of backpropagation in detail." },
  { s: "Speaker 2", t: "01:10", text: "Before we dive in, quick recap on the chain rule from lecture two?" },
  { s: "Speaker 1", t: "01:18", text: "Great question — yes, the chain rule is going to be our workhorse." },
];

function VideoDetail() {
  const { id } = Route.useParams();
  return (
    <AppShell
      title="Intro to Neural Networks — Lecture 4"
      subtitle={`Video #${id} • 58:22 • Uploaded Oct 12 • English`}
      actions={
        <>
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
            <Share2 className="size-4" /> Share
          </button>
          <button className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20">
            <Download className="size-4" /> Export
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Player */}
          <Panel className="overflow-hidden">
            <div className="relative grid aspect-video place-items-center bg-background">
              <div className="grid size-20 place-items-center rounded-full bg-primary/20 ring-2 ring-primary/40 shadow-glow">
                <Play className="size-8 fill-primary text-primary" />
              </div>
            </div>
            {/* Timeline with markers */}
            <div className="border-t border-border p-4">
              <div className="relative h-2 rounded-full bg-background">
                <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-primary" />
                {moments.map((m, i) => (
                  <div
                    key={i}
                    className={"absolute top-1/2 size-3 -translate-y-1/2 rounded-full ring-2 ring-background " + (m.primary ? "bg-primary" : "bg-muted-foreground")}
                    style={{ left: `${(i + 1) * 15}%` }}
                    title={`${m.t} — ${m.label}`}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                <span className="text-primary">18:42</span>
                <span>58:22</span>
              </div>
            </div>
          </Panel>

          {/* Transcript preview */}
          <Panel>
            <PanelHeader
              title="Transcript preview"
              action={
                <Link to="/app/transcripts" className="font-mono-tech text-[10px] uppercase tracking-widest text-primary hover:underline">
                  Open full transcript
                </Link>
              }
            />
            <div className="divide-y divide-border/60">
              {transcriptPreview.map((row, i) => (
                <div key={i} className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{row.s}</div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-primary">{row.t}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">{row.text}</p>
                </div>
              ))}
            </div>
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
            <p className="text-sm leading-relaxed text-muted-foreground">
              Lecture 4 formalizes backpropagation as a repeated application of the chain rule.
              The instructor walks through gradient flow across hidden layers, revisits common
              loss functions, and demonstrates why learning-rate choice dominates training
              stability. The final ten minutes cover practical debugging tips for vanishing gradients.
            </p>
            <div className="mt-4 border-t border-border pt-4">
              <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                Key takeaways
              </div>
              <ul className="space-y-2 text-sm">
                {["Chain rule is the mechanical basis of backprop", "Loss choice shapes gradient magnitude", "Learning rate schedule > model size for stability"].map((k) => (
                  <li key={k} className="flex gap-2 text-foreground">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" /> {k}
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          {/* Key moments */}
          <Panel>
            <PanelHeader title="Key moments" action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">{moments.length} found</span>} />
            <ul className="divide-y divide-border/60">
              {moments.map((m, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-surface/60">
                  <Clock className="size-4 text-primary" />
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">{m.label}</div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      {m.t} • score {m.score}
                    </div>
                  </div>
                  <button className="rounded-full border border-border bg-background px-3 py-1 text-xs text-primary hover:bg-primary/10">
                    Jump
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <div className="grid grid-cols-2 gap-3">
            <Link to="/app/transcripts" className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm font-medium hover:bg-surface">
              <FileText className="size-4" /> Transcript
            </Link>
            <Link to="/app/summaries" className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface/50 px-4 py-3 text-sm font-medium hover:bg-surface">
              <Sparkles className="size-4" /> Summary
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
