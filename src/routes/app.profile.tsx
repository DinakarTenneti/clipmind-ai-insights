import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader } from "@/components/app-shell";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile — ClipMind AI" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell title="Profile" subtitle="Manage your personal details and workspace preferences">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
        <Panel className="p-6 text-center">
          <div className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/40 font-display text-3xl font-bold text-primary-foreground shadow-glow ring-4 ring-border">
            AK
          </div>
          <h2 className="mt-4 font-display text-xl font-bold">Alex Kim</h2>
          <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
            Content Creator • Pro
          </div>
          <p className="mt-2 text-sm text-muted-foreground">alex@nexus.cloud</p>
          <button className="mt-6 w-full rounded-full border border-border bg-surface/60 py-2 text-sm font-medium hover:bg-surface">
            Change photo
          </button>
        </Panel>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Personal information" />
            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              <Field label="Full name" defaultValue="Alex Kim" />
              <Field label="Display name" defaultValue="alex" />
              <Field label="Email" defaultValue="alex@nexus.cloud" />
              <Field label="Time zone" defaultValue="Europe/Berlin" />
              <div className="sm:col-span-2">
                <Field label="Bio" defaultValue="Turning long recordings into short, useful signals." textarea />
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Change password" />
            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              <Field label="Current password" type="password" />
              <Field label="New password" type="password" />
            </div>
            <div className="border-t border-border/70 p-4 text-right">
              <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20">
                Update password
              </button>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Recent activity" />
            <ul className="divide-y divide-border/60 text-sm">
              {[
                { t: "Today 09:24", a: "Summarized Q3 All-Hands" },
                { t: "Yesterday", a: "Uploaded Intro to Neural Networks — Lecture 4" },
                { t: "Oct 12", a: "Shared summary with Priya Rao" },
              ].map((r) => (
                <li key={r.t} className="flex items-center justify-between px-5 py-3">
                  <span>{r.a}</span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                    {r.t}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  defaultValue,
  type = "text",
  textarea = false,
}: {
  label: string;
  defaultValue?: string;
  type?: string;
  textarea?: boolean;
}) {
  const cn = "w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {textarea ? (
        <textarea rows={3} defaultValue={defaultValue} className={cn} />
      ) : (
        <input type={type} defaultValue={defaultValue} className={cn} />
      )}
    </label>
  );
}
