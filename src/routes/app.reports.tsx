import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";
import { FileText, Download, Table } from "lucide-react";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — ClipMind AI" }] }),
  component: ReportsPage,
});

const history = [
  { name: "Weekly summary — Oct 14", type: "PDF", size: "1.2 MB", date: "Oct 14" },
  { name: "Transcripts export — Sept", type: "CSV", size: "480 KB", date: "Oct 01" },
  { name: "Processing history Q3", type: "PDF", size: "3.8 MB", date: "Sep 30" },
  { name: "Speaker analytics", type: "CSV", size: "212 KB", date: "Sep 22" },
];

function ReportsPage() {
  return (
    <AppShell title="Reports" subtitle="Export transcripts, summaries, and processing history">
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { icon: FileText, title: "Transcript bundle", body: "All transcripts in TXT, DOCX, or SRT." },
          { icon: FileText, title: "Summary report", body: "Combined AI summaries + takeaways in PDF." },
          { icon: Table, title: "Processing CSV", body: "Row-per-video queue, duration, credit usage." },
        ].map((c) => (
          <Panel key={c.title} className="p-5">
            <c.icon className="mb-4 size-5 text-primary" />
            <h3 className="font-display text-base font-semibold">{c.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
            <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20">
              <Download className="size-3.5" /> Generate
            </button>
          </Panel>
        ))}
      </div>

      <Panel>
        <PanelHeader title="Recent reports" />
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Size</th>
              <th className="px-5 py-3">Generated</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.name} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                <td className="px-5 py-3 font-medium">{r.name}</td>
                <td className="px-5 py-3"><span className="rounded bg-primary/15 px-2 py-0.5 font-mono-tech text-[10px] text-primary">{r.type}</span></td>
                <td className="px-5 py-3 text-muted-foreground">{r.size}</td>
                <td className="px-5 py-3 text-muted-foreground">{r.date}</td>
                <td className="px-5 py-3 text-right">
                  <button className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    <Download className="size-3.5" /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </AppShell>
  );
}
