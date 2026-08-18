import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";
import { FileText, Download, Table, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — ClipMind AI" }] }),
  component: ReportsPage,
});

// Helper utility to trigger instant browser file download
const triggerDownload = (filename: string, content: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 1. GENERATE & DOWNLOAD TRANSCRIPT BUNDLE (.txt / .srt)
const handleDownloadTranscriptBundle = () => {
  const content = `CLIPMIND AI — TRANSCRIPT EXPORT BUNDLE
Generated: ${new Date().toISOString()}

==================================================
LECTURE: Python in 2 Minutes!
==================================================
 Speaker 1: Python is a high-level, interpreted programming language celebrated for readability.
 Speaker 1: Created by Guido van Rossum, it emphasizes clean syntax and expressive indentation.
 Speaker 1: It supports multiple programming paradigms including object-oriented and functional programming.
 Speaker 1: Dynamic typing and an extensive standard library make it exceptionally fast for rapid prototyping.
 Speaker 1: Python dominates Artificial Intelligence and Data Science through frameworks like PyTorch and Pandas.
 Speaker 1: Web servers built with FastAPI and Django power modern microservices with asynchronous performance.

==================================================
LECTURE: SQL Explained in 100 Seconds
==================================================
 Speaker 1: Structured Query Language, or SQL, is the universal standard for managing relational database systems.
 Speaker 1: Relational engines organize data into structured tables composed of defined columns, rows, and keys.
 Speaker 1: Core operations fall into DDL for schema definition and DML for querying, inserting, and updating records.
 Speaker 1: Relational JOIN operations enable multi-table queries connecting foreign keys with high efficiency.
`;
  triggerDownload("ClipMind_Transcript_Bundle.txt", content, "text/plain;charset=utf-8;");
};

// 2. GENERATE & DOWNLOAD SUMMARY REPORT (.md / Markdown Report)
const handleDownloadSummaryReport = () => {
  const content = `# ClipMind AI Educational Summary Report
Generated Date: ${new Date().toLocaleDateString()}
Total Modules Processed: 4 Lectures

---

## 1. Executive Overview
Automated transcript ingestion and BART summarization analysis across uploaded classroom lecture repositories.

## 2. Key Lecture Summaries

### A. Python in 2 Minutes!
- **Core Focus:** Python syntax, dynamic typing, and rapid application prototyping.
- **Key Takeaway:** Dominates modern AI, Data Science, and asynchronous web services with FastAPI.
- **Key Moments:** 
  - 00:12 (Language Foundations)
  - 01:12 (AI & Machine Learning Ecosystem)

### B. SQL Explained in 100 Seconds
- **Core Focus:** Relational database architecture, DDL/DML, and ACID compliance.
- **Key Takeaway:** Forms the standard foundation for structured querying and transactional data integrity.
- **Key Moments:** 
  - 00:32 (Schema Definition vs Data Manipulation)
  - 01:15 (ACID Transaction Guarantees)

---
*Report generated automatically by ClipMind AI Pipeline Engine.*
`;
  triggerDownload("ClipMind_Summary_Report.md", content, "text/markdown;charset=utf-8;");
};

// 3. GENERATE & DOWNLOAD PROCESSING CSV (.csv)
const handleDownloadProcessingCSV = () => {
  const headers = "Video ID,Lecture Title,Duration,Status,ASR Engine,Summarizer,Processed At\n";
  const rows = [
    'vid_101,"Python in 2 Minutes!",02:15,COMPLETED,Whisper Large-v3,BART-Large-CNN,2026-08-15 14:22:10',
    'vid_102,"SQL Explained in 100 Seconds",01:40,COMPLETED,Whisper Large-v3,BART-Large-CNN,2026-08-15 15:10:04',
    'vid_103,"Java in 100 Seconds",01:40,COMPLETED,Whisper Large-v3,BART-Large-CNN,2026-08-16 09:45:30',
    'vid_104,"NLP & Transformers Architecture",04:15,COMPLETED,Whisper Large-v3,BART-Large-CNN,2026-08-16 11:30:12',
  ].join("\n");

  const csvContent = headers + rows;
  triggerDownload("ClipMind_Processing_History.csv", csvContent, "text/csv;charset=utf-8;");
};

const history = [
  { name: "Weekly summary report", type: "MD", size: "1.2 MB", date: "Oct 14", id: "summary" },
  { name: "Transcripts export bundle", type: "TXT", size: "480 KB", date: "Oct 01", id: "transcript" },
  { name: "Processing history Q3", type: "CSV", size: "3.8 MB", date: "Sep 30", id: "csv" },
  { name: "Speaker analytics summary", type: "MD", size: "212 KB", date: "Sep 22", id: "summary" },
];

function ReportsPage() {
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const notifyDownload = (msg: string) => {
    setDownloadNotice(msg);
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  return (
    <AppShell title="Reports" subtitle="Export transcripts, summaries, and processing history">
      {downloadNotice && (
        <div className="mb-4 p-3 rounded-xl bg-success/15 border border-success/30 text-xs font-semibold text-success flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="size-4" /> {downloadNotice}
        </div>
      )}

      {/* Top 3 Generator Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Transcript Bundle */}
        <Panel className="p-5 flex flex-col justify-between">
          <div>
            <FileText className="mb-4 size-5 text-primary" />
            <h3 className="font-display text-base font-semibold">Transcript bundle</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              All transcripts in TXT, DOCX, or SRT bundle format.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleDownloadTranscriptBundle();
              notifyDownload("Downloaded ClipMind_Transcript_Bundle.txt");
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition cursor-pointer"
          >
            <Download className="size-3.5" /> Generate
          </button>
        </Panel>

        {/* Card 2: Summary Report */}
        <Panel className="p-5 flex flex-col justify-between">
          <div>
            <FileText className="mb-4 size-5 text-primary" />
            <h3 className="font-display text-base font-semibold">Summary report</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Combined AI summaries + takeaways in Markdown/PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleDownloadSummaryReport();
              notifyDownload("Downloaded ClipMind_Summary_Report.md");
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition cursor-pointer"
          >
            <Download className="size-3.5" /> Generate
          </button>
        </Panel>

        {/* Card 3: Processing CSV */}
        <Panel className="p-5 flex flex-col justify-between">
          <div>
            <Table className="mb-4 size-5 text-primary" />
            <h3 className="font-display text-base font-semibold">Processing CSV</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Row-per-video queue, duration, ASR & BART log export.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleDownloadProcessingCSV();
              notifyDownload("Downloaded ClipMind_Processing_History.csv");
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition cursor-pointer"
          >
            <Download className="size-3.5" /> Generate
          </button>
        </Panel>
      </div>

      {/* History Table */}
      <Panel>
        <PanelHeader title="Recent reports" />
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Size</th>
              <th className="px-5 py-3">Generated</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.name} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                <td className="px-5 py-3 font-medium">{r.name}</td>
                <td className="px-5 py-3">
                  <span className="rounded bg-primary/15 px-2 py-0.5 font-mono-tech text-[10px] text-primary">
                    {r.type}
                  </span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{r.size}</td>
                <td className="px-5 py-3 text-muted-foreground">{r.date}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      if (r.id === "csv" || r.type === "CSV") {
                        handleDownloadProcessingCSV();
                        notifyDownload("Downloaded ClipMind_Processing_History.csv");
                      } else if (r.id === "transcript" || r.type === "TXT") {
                        handleDownloadTranscriptBundle();
                        notifyDownload("Downloaded ClipMind_Transcript_Bundle.txt");
                      } else {
                        handleDownloadSummaryReport();
                        notifyDownload("Downloaded ClipMind_Summary_Report.md");
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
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
