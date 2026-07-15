import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";
import { Settings, Shield, Bell, Sparkles, Languages, Palette, Lock, Database, KeyRound } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — ClipMind AI" }] }),
  component: SettingsPage,
});

const tabs = [
  { icon: Settings, label: "General" },
  { icon: Shield, label: "Security" },
  { icon: Bell, label: "Notifications" },
  { icon: Sparkles, label: "AI Preferences" },
  { icon: Languages, label: "Language" },
  { icon: Palette, label: "Theme" },
  { icon: Lock, label: "Privacy" },
  { icon: Database, label: "Storage" },
  { icon: KeyRound, label: "API Keys" },
];

function SettingsPage() {
  return (
    <AppShell title="Settings" subtitle="Preferences, integrations, and workspace controls">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
        <Panel className="p-3">
          <ul className="space-y-1">
            {tabs.map((t, i) => (
              <li key={t.label}>
                <button
                  className={
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium " +
                    (i === 3
                      ? "bg-primary/15 text-primary ring-1 ring-primary/30"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground")
                  }
                >
                  <t.icon className="size-4" /> {t.label}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="AI preferences" />
            <div className="space-y-4 p-6">
              <Row
                title="Auto-generate summary on upload"
                sub="Runs the summarization engine as soon as transcription completes."
                on
              />
              <Row
                title="Detect key moments"
                sub="Flag highlights, action items, and structural shifts automatically."
                on
              />
              <Row
                title="Speaker diarization"
                sub="Identify and label distinct speakers in the transcript."
                on
              />
              <Row
                title="Include filler words"
                sub="Keep 'um', 'uh', and pauses in raw transcript."
              />
              <div>
                <div className="mb-2 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Summary length
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Concise", "Balanced", "Detailed"].map((l, i) => (
                    <button
                      key={l}
                      className={
                        "rounded-full border px-4 py-1.5 text-xs font-medium " +
                        (i === 1
                          ? "border-primary/50 bg-primary/15 text-primary"
                          : "border-border bg-surface/50 text-muted-foreground hover:text-foreground")
                      }
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Language" />
            <div className="p-6">
              <label className="block">
                <span className="mb-1.5 block font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Default transcription language
                </span>
                <select className="w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:border-primary focus:outline-none">
                  <option>Auto-detect</option>
                  <option>English (US)</option>
                  <option>Spanish</option>
                  <option>Japanese</option>
                  <option>German</option>
                </select>
              </label>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Storage" />
            <div className="p-6">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>128 GB of 500 GB</span>
                <span className="font-mono-tech text-xs text-muted-foreground">26%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div className="h-full w-1/4 rounded-full bg-primary" />
              </div>
              <button className="mt-4 rounded-full border border-border bg-surface/60 px-4 py-2 text-sm font-medium hover:bg-surface">
                Manage storage
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Row({ title, sub, on }: { title: string; sub: string; on?: boolean }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-lg border border-border bg-background/50 p-4">
      <div>
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
      </div>
      <span
        className={
          "relative h-6 w-10 shrink-0 rounded-full transition-colors " +
          (on ? "bg-primary" : "bg-border")
        }
      >
        <span
          className={
            "absolute top-0.5 size-5 rounded-full bg-white transition-all " +
            (on ? "left-[calc(100%-1.375rem)]" : "left-0.5")
          }
        />
      </span>
    </label>
  );
}
