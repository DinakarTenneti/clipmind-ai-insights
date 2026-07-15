import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Play,
  Upload,
  Sparkles,
  Clock,
  FileText,
  Search,
  Zap,
  ArrowRight,
  Check,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClipMind AI — Video signals, decoded instantly" },
      {
        name: "description",
        content:
          "Turn hours of video into searchable transcripts, AI summaries, and key moments. Mission control for your content library.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-dvh bg-background font-sans text-foreground selection:bg-primary/30">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-md bg-primary font-display font-bold text-primary-foreground shadow-glow">
              C
            </div>
            <span className="font-display text-lg font-bold tracking-tight">ClipMind</span>
          </Link>
          <div className="hidden gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative overflow-hidden pb-24 pt-20">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,theme(colors.primary/0.18),transparent_60%)]" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-6 lg:grid-cols-2">
          <div className="animate-fade-in">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              ClipMind v2 engine live
            </div>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-foreground lg:text-7xl">
              Video signals,{" "}
              <span className="text-primary">decoded</span> instantly.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              The mission control for your content. ClipMind extracts key moments,
              transcripts, and summaries from hours of footage — while you sleep.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-[1.02]"
              >
                Start free upload <ArrowRight className="size-4" />
              </Link>
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/50 px-6 py-3.5 font-semibold text-foreground hover:bg-surface"
              >
                <Play className="size-4" /> Watch demo
              </a>
            </div>
            <div className="mt-12 flex items-center gap-4 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              <span>Trusted by research teams at</span>
              <div className="h-px flex-1 bg-border" />
              <span>Vertex</span>
              <span>Nexus</span>
              <span>Frame.io</span>
            </div>
          </div>

          {/* Hero product visual */}
          <div className="relative animate-fade-in [animation-delay:200ms]">
            <div className="absolute -inset-4 animate-pulse-glow rounded-3xl bg-primary/10 blur-3xl" />
            <div className="relative rounded-2xl border border-border bg-surface p-4 shadow-panel">
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono-tech text-[10px] text-primary">
                  SCANNING: LECTURE_04_NEURAL_NETS.MP4
                </span>
                <div className="flex gap-1.5">
                  <div className="size-2 rounded-full bg-destructive/60" />
                  <div className="size-2 rounded-full bg-warning/60" />
                  <div className="size-2 rounded-full bg-success/60" />
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid aspect-video w-full place-items-center overflow-hidden rounded-lg border border-border/60 bg-background/50">
                  <div className="flex flex-col items-center gap-2">
                    <div className="grid size-14 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/40">
                      <Play className="size-6 fill-primary text-primary" />
                    </div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      video feed
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                    <div className="relative h-full w-2/3 bg-primary">
                      <div className="absolute right-0 top-0 h-full w-1 bg-white shadow-[0_0_8px_white]" />
                    </div>
                  </div>
                  <div className="flex justify-between font-mono-tech text-[10px] text-muted-foreground">
                    <div className="flex gap-4">
                      <span className="text-primary">[04:22] Backprop Intro</span>
                      <span className="hidden sm:inline">[08:15] Loss Functions</span>
                      <span className="hidden md:inline">[12:40] Gradient Descent</span>
                    </div>
                    <span>24:00</span>
                  </div>
                </div>
                <div className="rounded border border-border/50 bg-background/40 p-3">
                  <p className="font-mono-tech text-[11px] leading-relaxed text-muted-foreground">
                    <span className="text-primary">[04:22]</span> "…Now we move into the actual architecture of backpropagation, where the chain rule becomes our primary tool for updating weights across hidden layers…"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section id="features" className="border-t border-border/40">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <div className="mb-3 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
              What ClipMind does
            </div>
            <h2 className="font-display text-4xl font-bold tracking-tight text-foreground">
              Three engines. One intelligent library.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                n: "01",
                icon: FileText,
                title: "Live Transcription",
                body: "99.2% accuracy across 48 languages with automatic speaker diarization and timestamps.",
              },
              {
                n: "02",
                icon: Clock,
                title: "Moment Detection",
                body: "AI automatically tags highlights, action items, decisions, and structural shifts.",
              },
              {
                n: "03",
                icon: Search,
                title: "Semantic Search",
                body: "Find exactly what was said across your entire video library in seconds.",
              },
            ].map((f) => (
              <div key={f.n} className="space-y-4">
                <div className="grid size-10 place-items-center rounded-lg border border-primary/20 bg-primary/10 font-mono-tech text-xs font-semibold text-primary">
                  {f.n}
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">{f.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border/40 bg-surface/20">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="mb-3 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                Workflow
              </div>
              <h2 className="max-w-lg font-display text-4xl font-bold tracking-tight">
                From raw footage to searchable intelligence in minutes.
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { step: "Upload", icon: Upload, body: "Drag & drop MP4, MOV, or paste a link. Any length." },
              { step: "AI processes", icon: Zap, body: "Transcription, moment detection, and summaries in parallel." },
              { step: "Explore", icon: Sparkles, body: "Jump to key moments, search transcripts, share summaries." },
            ].map((s, i) => (
              <div key={s.step} className="rounded-2xl border border-border bg-background p-6">
                <div className="mb-4 flex items-center justify-between">
                  <s.icon className="size-6 text-primary" />
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                    Step 0{i + 1}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold">{s.step}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-border/40">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
              {
                quote:
                  "We used to spend three hours reviewing recordings after every session. Now the summary lands in Slack before the meeting even ends.",
                name: "Priya Rao",
                role: "Head of Research, Vertex Studios",
              },
              {
                quote:
                  "ClipMind's key-moment detection is uncanny. It flags the exact 30 seconds we would have highlighted ourselves.",
                name: "Marcus Chen",
                role: "Content Lead, Nexus Cloud",
              },
            ].map((t) => (
              <blockquote key={t.name} className="rounded-2xl border border-border bg-surface/40 p-8">
                <p className="text-lg leading-relaxed text-foreground">"{t.quote}"</p>
                <footer className="mt-6 flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-full bg-primary/15 font-display font-semibold text-primary">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{t.name}</div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                      {t.role}
                    </div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t border-border/40 bg-surface/20">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <div className="mb-3 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
              Pricing
            </div>
            <h2 className="font-display text-4xl font-bold tracking-tight">
              Simple, credit-based. No surprises.
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { name: "Learner", price: "Free", tag: "5 hrs / mo", features: ["AI transcripts", "Basic summaries", "Bookmarks"] },
              { name: "Creator", price: "$24", tag: "per month", featured: true, features: ["50 hrs / mo", "Key moments", "Editable transcripts", "Export PDF & CSV"] },
              { name: "Team", price: "$96", tag: "per month", features: ["500 hrs pool", "Roles & sharing", "Analytics", "Priority processing"] },
            ].map((p) => (
              <div
                key={p.name}
                className={
                  "flex flex-col rounded-2xl border p-8 " +
                  (p.featured
                    ? "border-primary/50 bg-primary/10 shadow-glow"
                    : "border-border bg-background")
                }
              >
                <div className="mb-6">
                  <div className="font-display text-sm font-semibold text-muted-foreground">{p.name}</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-bold">{p.price}</span>
                    <span className="text-sm text-muted-foreground">{p.tag}</span>
                  </div>
                </div>
                <ul className="mb-8 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-muted-foreground">
                      <Check className="size-4 text-primary" /> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={
                    "mt-auto rounded-full px-5 py-2.5 text-center text-sm font-semibold " +
                    (p.featured
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-border bg-surface/50 text-foreground hover:bg-surface")
                  }
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border/40">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <div className="mb-12 text-center">
            <div className="mb-3 font-mono-tech text-[10px] uppercase tracking-widest text-primary">FAQ</div>
            <h2 className="font-display text-4xl font-bold tracking-tight">Common questions</h2>
          </div>
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface/30">
            {[
              { q: "What video formats do you support?", a: "MP4, MOV, WEBM, and MKV up to 4K. You can also paste YouTube or Vimeo links." },
              { q: "How accurate is the transcription?", a: "99.2% word accuracy on clear audio across 48 languages. Speaker diarization included." },
              { q: "Can I edit the AI transcripts?", a: "Yes — full inline editor with speaker labels, keyword highlighting, and version history." },
              { q: "Is my content private?", a: "All uploads are encrypted at rest. We never train models on customer content." },
            ].map((f) => (
              <details key={f.q} className="group p-6">
                <summary className="flex cursor-pointer items-center justify-between font-display text-lg font-semibold">
                  {f.q}
                  <span className="font-mono-tech text-primary transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/40">
        <div className="mx-auto max-w-5xl px-6 py-24 text-center">
          <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            Ready to decode your library?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Start with 5 free hours of processing. No credit card required.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-[1.02]"
          >
            Create your account <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-surface/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8">
          <div className="flex items-center gap-2">
            <div className="grid size-6 place-items-center rounded bg-primary font-display text-xs font-bold text-primary-foreground">
              C
            </div>
            <span className="font-display text-sm font-semibold">ClipMind AI</span>
            <span className="ml-3 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              © 2026
            </span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Security</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
