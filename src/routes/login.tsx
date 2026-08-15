import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { registerUserRecord } from "@/routes/app.admin";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ClipMind AI" },
      { name: "description", content: "Sign in to your ClipMind AI console." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  return <AuthLayout mode="login" />;
}

import { useState } from "react";
import { apiClient } from "@/lib/api-client";

export function AuthLayout({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("learner");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    if (!isLogin) {
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        setLoading(false);
        return;
      }
    }

    try {
      if (isLogin) {
        const res = await apiClient.post("/auth/login", { email, password });
        const userObj = res.data.user || {};
        const userRole = (res.data.role || userObj.role || "learner").toLowerCase();
        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("user_email", res.data.email || email);
        localStorage.setItem("user_role", userRole);
        localStorage.setItem("user_name", userObj.full_name || email.split("@")[0]);
        localStorage.setItem("user_id", userObj.id || "user-id");

        registerUserRecord({
          name: userObj.full_name || email.split("@")[0],
          email: res.data.email || email,
          role: userRole,
        });

        if (userRole === "admin" || userRole === "administrator") {
          window.location.href = "/app/admin";
        } else {
          window.location.href = "/app";
        }
      } else {
        const res = await apiClient.post("/auth/register", {
          email,
          password,
          full_name: fullName,
          role,
        });
        if (res.data.access_token) {
          const userRole = (res.data.role || role || "learner").toLowerCase();
          localStorage.setItem("token", res.data.access_token);
          localStorage.setItem("user_email", res.data.email || email);
          localStorage.setItem("user_role", userRole);
          localStorage.setItem("user_name", fullName || email.split("@")[0]);

          registerUserRecord({
            name: fullName || email.split("@")[0],
            email: res.data.email || email,
            role: userRole,
          });

          if (userRole === "admin" || userRole === "administrator") {
            window.location.href = "/app/admin";
          } else {
            window.location.href = "/app";
          }
        } else {
          window.location.href = "/login";
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || "An authentication error occurred.";
      setErrorMsg(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background lg:grid-cols-[1fr_1.1fr]">
      {/* Left panel — auth form */}
      <div className="flex flex-col justify-center px-6 py-12 md:px-16">
        <Link to="/" className="mb-12 flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-md bg-primary font-display font-bold text-primary-foreground shadow-glow">
            C
          </div>
          <span className="font-display text-lg font-bold tracking-tight">ClipMind</span>
        </Link>

        <div className="mx-auto w-full max-w-sm animate-fade-in">
          <div className="mb-8">
            <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
              {isLogin ? "Welcome back" : "Create account"}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {isLogin ? "Sign in to the console" : "Start decoding your library"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isLogin
                ? "Enter your details to access ClipMind."
                : "5 hours of processing free. No card required."}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Field label="Full name">
                <input
                  type="text"
                  placeholder="Alex Kim"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </Field>
            )}
            <Field label="Email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-surface/60 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </Field>
            <Field label="Password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-surface/60 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </Field>
            {!isLogin && (
              <Field label="Confirm password">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </Field>
            )}
            {!isLogin && (
              <Field label="Your role">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="learner">Learner (Consume Content & Save History)</option>
                  <option value="creator">Content Creator (Upload & Generate Analytics)</option>
                  <option value="educator">Educator (Manage Lecture Materials & Students)</option>
                  <option value="admin">Administrator (Platform Operations & System Control)</option>
                </select>

              </Field>
            )}
            {isLogin ? (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-muted-foreground">
                  <input type="checkbox" className="size-4 rounded border-border bg-surface accent-primary" />
                  Remember me
                </label>
                <a href="#" className="font-medium text-primary hover:underline">
                  Forgot password?
                </a>
              </div>
            ) : (
              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <input type="checkbox" required className="mt-0.5 size-4 rounded border-border bg-surface accent-primary" />
                <span>
                  I agree to the{" "}
                  <a href="#" className="text-primary hover:underline">Terms</a> and{" "}
                  <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                </span>
              </label>
            )}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-[1.01] disabled:opacity-50"
            >
              {loading ? "Processing..." : (isLogin ? "Sign in" : "Create account")} <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
              or
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface/60 px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface">
            <svg className="size-4" viewBox="0 0 24 24" aria-hidden>
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.3 14.7 2.3 12 2.3 6.7 2.3 2.5 6.6 2.5 12S6.7 21.7 12 21.7c6.9 0 9.5-4.9 9.5-9.4 0-.6-.1-1.1-.2-1.6H12z" />
            </svg>
            Continue with Google
          </button>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            {isLogin ? "New to ClipMind?" : "Already have an account?"}{" "}
            <Link to={isLogin ? "/register" : "/login"} className="font-semibold text-primary hover:underline">
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </div>
      </div>

      {/* Right panel — atmosphere */}
      <div className="relative hidden overflow-hidden border-l border-border bg-surface/20 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,theme(colors.primary/0.2),transparent_60%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="font-mono-tech text-[10px] uppercase tracking-widest text-primary">
            ClipMind Console / Session
          </div>
          <div className="max-w-md">
            <p className="font-display text-3xl font-semibold leading-tight text-foreground">
              "It flags the exact 30 seconds we would have highlighted ourselves."
            </p>
            <div className="mt-6 font-mono-tech text-xs uppercase tracking-widest text-muted-foreground">
              Marcus Chen — Nexus Cloud
            </div>
          </div>
          <div className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
            v2.0.4 • US-EAST • encrypted
          </div>
        </div>
      </div>
    </div>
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
