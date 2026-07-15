import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel } from "@/components/app-shell";
import { CheckCircle2, AlertCircle, Sparkles, Share2, FileDown } from "lucide-react";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — ClipMind AI" }] }),
  component: NotificationsPage,
});

const items = [
  { icon: CheckCircle2, tone: "success", title: "Upload complete", body: "Q4_kickoff_recording.mp4 finished uploading (482 MB).", time: "just now", unread: true },
  { icon: Sparkles, tone: "primary", title: "AI processing complete", body: "Intro to Neural Networks — Lecture 4 is ready to explore.", time: "12 min ago", unread: true },
  { icon: AlertCircle, tone: "warn", title: "Processing warning", body: "Low audio detected in 03:22–04:10. Transcript may be less accurate.", time: "1 hr ago" },
  { icon: Share2, tone: "primary", title: "Shared with you", body: "Priya Rao shared the summary of Product Strategy Sync.", time: "3 hr ago" },
  { icon: FileDown, tone: "success", title: "Report generated", body: "Weekly summary — Oct 14 is available in Reports.", time: "Yesterday" },
];

const toneMap = {
  success: "text-success bg-success/15",
  primary: "text-primary bg-primary/15",
  warn: "text-warning bg-warning/15",
} as const;

function NotificationsPage() {
  return (
    <AppShell
      title="Notifications"
      subtitle="Updates from your uploads, AI runs, and shared content"
      actions={
        <button className="rounded-full border border-border bg-surface/50 px-4 py-2 text-sm font-medium hover:bg-surface">
          Mark all as read
        </button>
      }
    >
      <Panel>
        <ul className="divide-y divide-border/60">
          {items.map((n, i) => {
            const Icon = n.icon;
            return (
              <li key={i} className={"flex items-start gap-4 px-5 py-4 " + (n.unread ? "bg-primary/5" : "")}>
                <div className={"grid size-9 shrink-0 place-items-center rounded-full " + toneMap[n.tone as keyof typeof toneMap]}>
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-foreground">{n.title}</div>
                    {n.unread && <span className="size-1.5 rounded-full bg-primary" />}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                </div>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  {n.time}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </AppShell>
  );
}
