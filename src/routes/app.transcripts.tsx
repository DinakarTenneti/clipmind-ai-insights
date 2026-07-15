import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel } from "@/components/app-shell";
import { Search, Copy, Download, Edit3 } from "lucide-react";

export const Route = createFileRoute("/app/transcripts")({
  head: () => ({ meta: [{ title: "Transcript — ClipMind AI" }] }),
  component: TranscriptPage,
});

const rows = [
  { s: "Prof. Chen", t: "00:04", text: "Alright everyone, welcome back to lecture four." },
  { s: "Prof. Chen", t: "00:22", text: "Today we're covering the mechanics of backpropagation in detail." },
  { s: "Student", t: "01:10", text: "Quick recap on the chain rule from lecture two?" },
  { s: "Prof. Chen", t: "01:18", text: "Great question — the chain rule is our workhorse. It lets us decompose a nested function's derivative into a product of local derivatives, which is exactly what we need when a signal flows through many layers." },
  { s: "Prof. Chen", t: "04:22", text: "So here's the setup for backpropagation. We start with the loss at the output layer, then work backward through the network, layer by layer, accumulating gradients." },
  { s: "Student", t: "06:40", text: "Does the order of updates matter within a batch?" },
  { s: "Prof. Chen", t: "06:47", text: "Within a batch, no — everything is computed in parallel. Between batches, absolutely yes." },
  { s: "Prof. Chen", t: "08:15", text: "Let's talk about loss functions. Cross-entropy for classification, MSE for regression, but the shape of the gradient really matters here." },
];

function TranscriptPage() {
  return (
    <AppShell
      title="Transcript"
      subtitle="Intro to Neural Networks — Lecture 4"
      actions={
        <>
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
            <Edit3 className="size-4" /> Edit
          </button>
          <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
            <Copy className="size-4" /> Copy
          </button>
          <button className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20">
            <Download className="size-4" /> Export
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_16rem]">
        <Panel>
          {/* Search bar */}
          <div className="flex items-center gap-3 border-b border-border p-4">
            <Search className="size-4 text-muted-foreground" />
            <input
              placeholder="Search within transcript…"
              className="w-full bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
            />
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              2,384 words
            </span>
          </div>
          <div className="max-h-[70dvh] divide-y divide-border/50 overflow-y-auto">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[8rem_1fr] gap-4 px-5 py-4 hover:bg-surface/60">
                <div>
                  <div className="text-sm font-semibold text-foreground">{r.s}</div>
                  <button className="font-mono-tech text-[10px] uppercase tracking-widest text-primary hover:underline">
                    {r.t}
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {highlight(r.text, ["chain rule", "backpropagation", "gradient"])}
                </p>
              </div>
            ))}
          </div>
        </Panel>

        {/* Speaker legend */}
        <div className="space-y-6">
          <Panel className="p-5">
            <h3 className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Speakers
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary" /> Prof. Chen
                </span>
                <span className="font-mono-tech text-[10px] text-muted-foreground">72%</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-chart-2" /> Student
                </span>
                <span className="font-mono-tech text-[10px] text-muted-foreground">28%</span>
              </li>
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
