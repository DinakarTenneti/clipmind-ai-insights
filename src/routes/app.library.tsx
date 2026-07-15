import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, AiBadge } from "@/components/app-shell";
import { Play, Filter, LayoutGrid, List, Search } from "lucide-react";

export const Route = createFileRoute("/app/library")({
  head: () => ({ meta: [{ title: "Library — ClipMind AI" }] }),
  component: LibraryPage,
});

const videos = [
  { id: "1", title: "Q3 All-Hands Recording", duration: "42:18", date: "Oct 14", status: "ready", category: "Meeting" },
  { id: "2", title: "Intro to Neural Networks — Lecture 4", duration: "58:22", date: "Oct 12", status: "processing", category: "Lecture" },
  { id: "3", title: "User Interview #08", duration: "45:10", date: "Oct 10", status: "ready", category: "Interview" },
  { id: "4", title: "Product Strategy Sync", duration: "14:20", date: "Oct 09", status: "ready", category: "Meeting" },
  { id: "5", title: "Design Feedback Workshop", duration: "58:32", date: "Oct 06", status: "ready", category: "Workshop" },
  { id: "6", title: "Investor Briefing Q3", duration: "32:04", date: "Oct 04", status: "failed", category: "Meeting" },
  { id: "7", title: "Podcast: Future of AI Tooling", duration: "1:12:40", date: "Oct 02", status: "ready", category: "Podcast" },
  { id: "8", title: "Weekly Engineering Standup", duration: "22:15", date: "Sep 30", status: "ready", category: "Meeting" },
];

function LibraryPage() {
  return (
    <AppShell
      title="Video library"
      subtitle="128 videos • 42.5 hours processed"
      actions={
        <div className="flex items-center gap-1 rounded-full border border-border bg-surface/50 p-1">
          <button className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
            <LayoutGrid className="size-3.5" /> Grid
          </button>
          <button className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">
            <List className="size-3.5" /> List
          </button>
        </div>
      }
    >
      {/* Filter bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm">
          <Search className="size-4 text-muted-foreground" />
          <input placeholder="Search titles, transcripts, speakers…" className="w-full bg-transparent focus:outline-none" />
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
          <Filter className="size-4" /> Filters
        </button>
        <select className="rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-foreground">
          <option>All categories</option>
          <option>Meeting</option>
          <option>Lecture</option>
          <option>Interview</option>
          <option>Podcast</option>
        </select>
        <select className="rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-foreground">
          <option>Newest first</option>
          <option>Oldest first</option>
          <option>Duration</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((v) => (
          <Link
            key={v.id}
            to="/app/videos/$id"
            params={{ id: v.id }}
            className="group overflow-hidden rounded-xl border border-border bg-surface/40 transition-colors hover:border-primary/50"
          >
            <div className="relative grid aspect-video place-items-center border-b border-border bg-background">
              <Play className="size-8 text-primary opacity-70 transition-transform group-hover:scale-110" />
              <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono-tech text-[10px] text-white">
                {v.duration}
              </span>
              <span
                className={
                  "absolute left-2 top-2 rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-widest " +
                  (v.status === "ready"
                    ? "bg-success/20 text-success"
                    : v.status === "processing"
                    ? "bg-primary/20 text-primary"
                    : "bg-destructive/20 text-destructive")
                }
              >
                {v.status}
              </span>
            </div>
            <div className="p-4">
              <div className="line-clamp-1 text-sm font-semibold text-foreground group-hover:text-primary">
                {v.title}
              </div>
              <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                <span>{v.category}</span>
                <span>{v.date}</span>
              </div>
              {v.status === "ready" && (
                <div className="mt-3"><AiBadge>AI Complete</AiBadge></div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      <Panel className="mt-8 flex items-center justify-between p-4">
        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
          Showing 1–8 of 128
        </span>
        <div className="flex items-center gap-1">
          {["‹", "1", "2", "3", "…", "16", "›"].map((p, i) => (
            <button
              key={i}
              className={
                "min-w-8 rounded-md px-2.5 py-1 text-sm " +
                (p === "1" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground")
              }
            >
              {p}
            </button>
          ))}
        </div>
      </Panel>
    </AppShell>
  );
}
