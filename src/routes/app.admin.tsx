import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard, ProgressBar } from "@/components/app-shell";
import { Cpu, ShieldAlert, Activity, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/app/admin")({
  head: () => ({ meta: [{ title: "Admin — ClipMind AI" }] }),
  component: AdminPage,
});

const users = [
  { name: "Alex Kim", email: "alex@nexus.cloud", role: "Creator", status: "active", used: "84%" },
  { name: "Priya Rao", email: "priya@vertex.studio", role: "Educator", status: "active", used: "62%" },
  { name: "Marcus Chen", email: "marcus@nexus.cloud", role: "Admin", status: "active", used: "40%" },
  { name: "Sofia Alvarez", email: "sofia@lab.io", role: "Learner", status: "invited", used: "0%" },
  { name: "Jonas Berg", email: "jonas@studio.tv", role: "Creator", status: "active", used: "28%" },
];

const logs = [
  { t: "09:24:11", lvl: "info", msg: "Summary job #4821 completed in 42s" },
  { t: "09:18:02", lvl: "warn", msg: "Low audio detected on upload #4820" },
  { t: "09:12:44", lvl: "info", msg: "New user registered: sofia@lab.io" },
  { t: "08:51:30", lvl: "error", msg: "Transcription retry #3 on job #4819" },
  { t: "08:42:00", lvl: "info", msg: "Model v2.0.4 warm-boot completed" },
];

const lvlColor = {
  info: "text-muted-foreground",
  warn: "text-warning",
  error: "text-destructive",
} as const;

function AdminPage() {
  return (
    <AppShell title="Admin console" subtitle="Users, moderation, model health, and system logs">
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total users" value="1,284" delta="↑ 42 this week" />
        <StatCard label="Active (30d)" value="836" />
        <StatCard label="Videos on platform" value="8,412" />
        <StatCard label="Processing queue" value="17" accent />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel>
          <PanelHeader
            title="Users"
            action={
              <button className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                Invite user
              </button>
            }
          />
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Usage</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.email} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <div className="font-medium text-foreground">{u.name}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-primary/15 px-2 py-0.5 font-mono-tech text-[10px] text-primary">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{u.used}</td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-widest " +
                        (u.status === "active"
                          ? "bg-success/15 text-success"
                          : "bg-warning/15 text-warning")
                      }
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className="space-y-6">
          <Panel className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="size-4 text-primary" />
              <h3 className="font-display text-base font-semibold">System health</h3>
            </div>
            <ul className="space-y-4 text-sm">
              <Health label="API latency (p95)" value="128 ms" bar={30} tone="success" />
              <Health label="Model queue depth" value="17" bar={42} tone="primary" />
              <Health label="Storage" value="128 / 500 GB" bar={26} tone="success" />
              <Health label="Error rate (24h)" value="0.24%" bar={12} tone="success" />
            </ul>
          </Panel>

          <Panel>
            <PanelHeader title="System logs" action={<span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">live</span>} />
            <ul className="max-h-72 overflow-y-auto divide-y divide-border/50 font-mono-tech text-xs">
              {logs.map((l, i) => (
                <li key={i} className="flex gap-3 px-5 py-2">
                  <span className="text-muted-foreground">{l.t}</span>
                  <span className={"font-semibold uppercase " + lvlColor[l.lvl as keyof typeof lvlColor]}>
                    {l.lvl}
                  </span>
                  <span className="text-foreground/80">{l.msg}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Cpu className="size-4 text-primary" />
              <h3 className="font-display text-base font-semibold">Model monitoring</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>ClipMind Whisper v2.0.4</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-widest text-success">
                  <CheckCircle2 className="size-3" /> healthy
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Summarizer LLM v3.1</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-widest text-success">
                  <CheckCircle2 className="size-3" /> healthy
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Moments detector v1.2</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-widest text-warning">
                  <ShieldAlert className="size-3" /> degraded
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Health({ label, value, bar, tone }: { label: string; value: string; bar: number; tone: "success" | "primary" }) {
  return (
    <li>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono-tech text-xs text-foreground">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-background">
        <div className={"h-full rounded-full " + (tone === "success" ? "bg-success" : "bg-primary")} style={{ width: `${bar}%` }} />
      </div>
    </li>
  );
}
