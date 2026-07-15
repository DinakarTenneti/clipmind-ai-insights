import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, ProgressBar } from "@/components/app-shell";
import { UploadCloud, FileVideo, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/upload")({
  head: () => ({ meta: [{ title: "Upload — ClipMind AI" }] }),
  component: UploadPage,
});

function UploadPage() {
  return (
    <AppShell title="Upload video" subtitle="Drop a file, paste a link, or select from your device. Any length, up to 4K.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* Dropzone */}
          <label className="group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface/30 py-20 text-center transition-colors hover:border-primary/60 hover:bg-primary/5">
            <input type="file" className="sr-only" />
            <div className="grid size-16 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/30">
              <UploadCloud className="size-7 text-primary" />
            </div>
            <div className="mt-4 font-display text-lg font-semibold">Drop your video here</div>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              MP4, MOV, WEBM, MKV up to 5GB. Or click to browse files.
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20"
            >
              Browse files
            </button>
          </label>

          {/* Currently uploading */}
          <Panel>
            <PanelHeader title="Uploading" action={<span className="text-xs text-muted-foreground">1 file</span>} />
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded border border-border bg-background">
                  <FileVideo className="size-5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">Q4_kickoff_recording.mp4</div>
                  <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                    482 MB • 62% uploaded
                  </div>
                  <div className="mt-2"><ProgressBar value={62} /></div>
                </div>
                <button className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground hover:text-foreground">
                  Cancel
                </button>
              </div>
            </div>
          </Panel>
        </div>

        {/* Metadata form */}
        <Panel className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h3 className="font-display text-base font-semibold">Video details</h3>
          </div>
          <div className="space-y-4">
            <Field label="Title">
              <input className="input-base" placeholder="Q4 kickoff recording" defaultValue="Q4 kickoff recording" />
            </Field>
            <Field label="Description">
              <textarea rows={3} className="input-base" placeholder="Optional notes for context…" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category">
                <select className="input-base">
                  <option>Meeting</option>
                  <option>Lecture</option>
                  <option>Interview</option>
                  <option>Podcast</option>
                </select>
              </Field>
              <Field label="Language">
                <select className="input-base">
                  <option>Auto-detect</option>
                  <option>English</option>
                  <option>Spanish</option>
                  <option>Japanese</option>
                </select>
              </Field>
            </div>
            <div className="space-y-2 rounded-lg border border-border bg-background/60 p-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" defaultChecked className="size-4 rounded border-border accent-primary" />
                Generate transcript
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" defaultChecked className="size-4 rounded border-border accent-primary" />
                Detect key moments
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" defaultChecked className="size-4 rounded border-border accent-primary" />
                Generate summary
              </label>
            </div>
            <button className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.01] transition-transform">
              Process with AI
            </button>
          </div>
        </Panel>
      </div>

      <style>{`.input-base { width: 100%; border-radius: 0.5rem; border: 1px solid var(--color-border); background: color-mix(in oklab, var(--color-surface) 60%, transparent); padding: 0.625rem 0.875rem; font-size: 0.875rem; color: var(--color-foreground); outline: none; }
        .input-base:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px oklch(from var(--color-primary) l c h / 0.3); }`}</style>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
