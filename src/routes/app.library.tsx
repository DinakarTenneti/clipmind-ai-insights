import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Panel, AiBadge } from "@/components/app-shell";
import { Play, Filter, LayoutGrid, List, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { ErrorBoundary } from "@/components/error-boundary";
import { useState } from "react";

export const Route = createFileRoute("/app/library")({
  head: () => ({ meta: [{ title: "Library — ClipMind AI" }] }),
  component: LibraryPageWrapper,
});

function LibrarySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div key={i} className="rounded-xl border border-border bg-surface/40 overflow-hidden animate-pulse">
          <div className="aspect-video bg-primary/10 border-b border-border" />
          <div className="p-4 space-y-2.5">
            <div className="h-4 bg-primary/10 rounded w-3/4" />
            <div className="h-3 bg-primary/10 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function LibraryPageWrapper() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["videos-library"],
    queryFn: async () => {
      const res = await apiClient.get("/videos");
      return res.data as any[];
    },
  });

  return (
    <AppShell
      title="Video library"
      subtitle={`${data?.length || 0} videos processed`}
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
      <ErrorBoundary onRetry={refetch}>
        <LibraryPageInner data={data} isLoading={isLoading} error={error} />
      </ErrorBoundary>
    </AppShell>
  );
}

interface LibraryPageInnerProps {
  data?: any[];
  isLoading: boolean;
  error: any;
}

function LibraryPageInner({ data = [], isLoading, error }: LibraryPageInnerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [sortBy, setSortBy] = useState("Newest first");

  if (isLoading) {
    return <LibrarySkeleton />;
  }

  if (error) {
    throw error;
  }

  // Client-side filtering and sorting for rich interactivity
  let filtered = data.filter((v) => {
    const matchesSearch = v.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "All categories" ||
      v.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  if (sortBy === "Newest first") {
    // Already ordered desc by backend, but make it robust
    // since we get strings, let's keep array order
  } else if (sortBy === "Oldest first") {
    filtered = [...filtered].reverse();
  }

  return (
    <div className="animate-fade-in">
      {/* Filter bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search titles, transcripts, speakers…"
            className="w-full bg-transparent focus:outline-none"
          />
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
          <Filter className="size-4" /> Filters
        </button>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-foreground focus:outline-none"
        >
          <option>All categories</option>
          <option>Meeting</option>
          <option>Lecture</option>
          <option>Interview</option>
          <option>Podcast</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-full border border-border bg-surface/50 px-4 py-2 text-sm text-foreground focus:outline-none"
        >
          <option>Newest first</option>
          <option>Oldest first</option>
          <option>Duration</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center border border-border/40 rounded-2xl bg-surface/20">
          <p className="text-sm text-muted-foreground">No videos found matching your selection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((v) => (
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
                      : v.status === "processing" || v.status === "queued"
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
                  <div className="mt-3">
                    <AiBadge>AI Complete</AiBadge>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

