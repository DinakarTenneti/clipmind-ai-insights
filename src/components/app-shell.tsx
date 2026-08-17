import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, ReactNode } from "react";
import { apiClient } from "@/lib/api-client";
import {
  LayoutDashboard,
  Upload,
  Library,
  GraduationCap,
  Cpu,
  FileText,
  Sparkles,
  Clock,
  BarChart3,
  FileDown,
  Bell,
  Settings,
  Shield,
  Search,
  LogOut,
  User,
  Video,
  X,
} from "lucide-react";


import { useAuth, RoleType } from "@/context/AuthContext";

const allPrimaryNav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/upload", label: "Upload Lecture", icon: Upload, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/learner/classrooms", label: "My Classrooms", icon: GraduationCap, roles: ["learner"] },
  { to: "/app/educator/classrooms", label: "Classrooms", icon: GraduationCap, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/processing", label: "AI Processing", icon: Cpu, roles: ["creator", "content_creator", "educator"] },
] as const;

const allIntelligenceNav = [
  { to: "/app/transcripts", label: "Transcript Editor", icon: FileText, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/summaries", label: "Educational Summaries", icon: Sparkles, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/moments", label: "Key Moments", icon: Clock, roles: ["creator", "content_creator", "educator"] },
] as const;

const allInsightsNav = [
  { to: "/app/analytics", label: "Student Engagement", icon: BarChart3, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/reports", label: "Reports", icon: FileDown, roles: ["creator", "content_creator", "educator"] },
  { to: "/app/notifications", label: "Saved Bookmarks & History", icon: Bell, roles: ["learner", "creator", "content_creator"] },
] as const;

const allAccountNav = [
  { to: "/app/profile", label: "Profile & Settings", icon: User, roles: ["learner", "creator", "content_creator", "educator", "admin"] },
  { to: "/app/settings", label: "Settings", icon: Settings, roles: ["creator", "content_creator", "educator", "admin"] },
  { to: "/app/admin", label: "Admin Console", icon: Shield, roles: ["admin"] },
] as const;

function NavItem({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      className={
        "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors " +
        (active
          ? "bg-primary/15 text-primary ring-1 ring-primary/30"
          : "text-muted-foreground hover:bg-surface hover:text-foreground")
      }
    >
      <Icon className="size-4 shrink-0" strokeWidth={active ? 2.4 : 2} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function NavGroup({
  label,
  items,
  pathname,
  currentRole,
}: {
  label: string;
  items: ReadonlyArray<{ to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean; roles: readonly string[] }>;
  pathname: string;
  currentRole: string;
}) {
  const normRole = currentRole.toUpperCase();
  const filteredItems = items.filter((item) => {
    if (normRole.includes("ADMIN")) {
      return item.roles.includes("admin");
    }
    if (normRole.includes("CREATOR")) {
      return item.roles.includes("creator") || item.roles.includes("content_creator");
    }
    if (normRole.includes("EDUCATOR")) {
      return item.roles.includes("educator");
    }
    if (normRole.includes("LEARNER")) {
      return item.roles.includes("learner");
    }
    return item.roles.map((r) => r.toLowerCase()).includes(normRole.toLowerCase());
  });

  if (filteredItems.length === 0) return null;

  return (
    <div className="space-y-1">
      <div className="px-3 pb-1 pt-4 font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground/60">
        {label}
      </div>
      {filteredItems.map((item) => {
        let displayLabel = item.label;
        if (normRole.includes("EDUCATOR")) {
          if (item.to === "/app/upload") displayLabel = "Upload Lecture";
          if (item.to === "/app/transcripts") displayLabel = "Transcript Editor";
          if (item.to === "/app/summaries") displayLabel = "Educational Summaries";
          if (item.to === "/app/analytics") displayLabel = "Student Engagement";
        }
        if (normRole.includes("LEARNER")) {
          if (item.to === "/app/learner/classrooms" || item.to === "/app/classrooms") displayLabel = "My Classrooms";
          if (item.to === "/app/notifications") displayLabel = "Saved Bookmarks & History";
          if (item.to === "/app/profile") displayLabel = "Profile & Settings";
        }
        const active = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(item.to + "/");
        return <NavItem key={item.to} to={item.to} label={displayLabel} icon={item.icon} active={active} />;
      })}
    </div>
  );
}

const roleLabelMap: Record<string, string> = {
  LEARNER: "Learner",
  learner: "Learner",
  CONTENT_CREATOR: "Content Creator",
  creator: "Content Creator",
  content_creator: "Content Creator",
  EDUCATOR: "Educator",
  educator: "Educator",
  ADMINISTRATOR: "ADMINISTRATOR",
  ADMIN: "ADMINISTRATOR",
  admin: "ADMINISTRATOR",
  administrator: "ADMINISTRATOR",
};import { HighlightText } from "@/components/highlight-text";

export function AppShell({
  children,
  title,
  subtitle,
  actions,
  searchQuery: externalSearchQuery,
  onSearchQueryChange,
  onJumpToTimestamp,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
  onJumpToTimestamp?: (seconds: number) => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { user, role, logout, switchRole } = useAuth();

  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;

  const handleSearchChange = (q: string) => {
    if (onSearchQueryChange) {
      onSearchQueryChange(q);
    } else {
      setInternalSearchQuery(q);
    }
  };

  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await apiClient.get(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res.data.results || []);
        setShowDropdown(true);
      } catch (err) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = (item: any) => {
    setShowDropdown(false);
    const secs = typeof item.timestamp_seconds === "number" ? item.timestamp_seconds : 0;

    if (onJumpToTimestamp && pathname.includes(`/app/videos/${item.video_id}`)) {
      onJumpToTimestamp(secs);
    } else {
      navigate({
        to: `/app/videos/${item.video_id}` as any,
        search: {
          t: secs,
          q: searchQuery.trim(),
        } as any,
      });
    }
  };


  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="grid size-8 place-items-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground shadow-glow">
              C
            </div>
            <span className="font-display text-base font-bold tracking-tight">ClipMind</span>
          </div>
          <span className="rounded bg-primary/20 px-2 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-wider text-primary">
            {roleLabelMap[role] || role}
          </span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
          <NavGroup label="Main" items={allPrimaryNav} pathname={pathname} currentRole={role} />
          <NavGroup label="Intelligence" items={allIntelligenceNav} pathname={pathname} currentRole={role} />
          <NavGroup label="Insights" items={allInsightsNav} pathname={pathname} currentRole={role} />
          <NavGroup label="Account" items={allAccountNav} pathname={pathname} currentRole={role} />
        </nav>
        <div className="border-t border-border p-4">
          <div className="rounded-xl border border-border bg-surface/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                Active Role
              </span>
              <select
                value={user?.role?.toUpperCase().includes("ADMIN") ? "ADMINISTRATOR" : user?.role?.toUpperCase().replace(/\s+/g, "_") || role?.toUpperCase() || "ADMINISTRATOR"}
                onChange={(e) => switchRole(e.target.value)}
                className="rounded bg-background px-2 py-0.5 text-xs font-semibold text-primary border border-border focus:outline-none"
              >
                <option value="ADMINISTRATOR">Administrator</option>
                <option value="CONTENT_CREATOR">Content Creator</option>
                <option value="EDUCATOR">Educator</option>
                <option value="LEARNER">Learner</option>
              </select>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-background">
              <div className="h-full w-4/5 rounded-full bg-primary" />
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>


      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-8">
          <div ref={searchContainerRef} className="relative hidden max-w-md flex-1 md:block">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface/60 px-3 py-2 text-sm focus-within:ring-1 focus-within:ring-primary">
              <Search className="size-4 text-muted-foreground shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowDropdown(true)}
                placeholder="Search videos, transcripts, moments…"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {searchQuery ? (
                <button onClick={() => handleSearchChange("")} className="text-muted-foreground hover:text-foreground">
                  <X className="size-4" />
                </button>
              ) : (
                <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono-tech text-[10px] text-muted-foreground md:inline">
                  ⌘K
                </kbd>
              )}
            </div>

            {/* Dropdown Modal overlay */}
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full mt-2 max-h-96 overflow-y-auto rounded-xl border border-border bg-surface/95 p-2 shadow-2xl backdrop-blur-xl z-50 animate-fade-in">
                {isSearching ? (
                  <div className="p-4 text-center text-xs text-muted-foreground animate-pulse">
                    Searching transcripts and moments...
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    No matching results found for "{searchQuery}".
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {searchResults.map((item: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => handleResultClick(item)}
                        className="w-full text-left p-3 hover:bg-primary/10 rounded-lg transition-colors flex items-start gap-3 group"
                      >
                        {item.type === "video" ? (
                          <Video className="size-4 text-primary shrink-0 mt-0.5" />
                        ) : item.type === "key_moment" ? (
                          <Clock className="size-4 text-primary shrink-0 mt-0.5" />
                        ) : (
                          <FileText className="size-4 text-primary shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                              <HighlightText text={item.video_title} query={searchQuery} />
                            </span>
                            <span className="font-mono-tech text-[10px] uppercase text-primary font-bold shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                            <HighlightText text={item.match_text} query={searchQuery} />
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link
              to="/app/notifications"
              aria-label="Bookmarks & History"
              className="relative grid size-9 place-items-center rounded-full border border-border bg-surface/60 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Bell className="size-4" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
            </Link>
            <Link
              to="/app/profile"
              className="flex items-center gap-2 rounded-lg p-1 hover:bg-surface/80 transition-all border border-transparent hover:border-border"
              title="View Profile & Manage Role"
            >
              <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/40 font-display text-xs font-bold text-primary-foreground ring-2 ring-border uppercase">
                {user?.full_name ? user.full_name.slice(0, 2) : (role ? role.slice(0, 2) : "CM")}
              </div>
              <div className="hidden flex-col md:flex">
                <span className="text-xs font-semibold text-foreground leading-tight">
                  {user?.full_name || user?.email || "ClipMind User"}
                </span>
                <span className="text-[10px] text-primary font-mono-tech font-bold uppercase">
                  {roleLabelMap[role] || role}
                </span>
              </div>
            </Link>

          </div>

        </header>

        {/* Page header */}
        <div className="border-b border-border/60 bg-background px-4 py-6 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-1 font-mono-tech text-[10px] uppercase tracking-widest text-primary">
                ClipMind Console
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </div>
        </div>

        <main className="min-w-0 flex-1 px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}

/* -------- Reusable primitives -------- */

export function Panel({
  children,
  className = "",
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={
        "rounded-xl border border-border bg-surface/40 backdrop-blur-sm " + className
      }
      {...rest}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
      <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  accent,
}: {
  label: string;
  value: string;
  delta?: string;
  accent?: boolean;
}) {
  return (
    <Panel className="p-5">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      <div
        className={
          "font-display text-2xl font-bold tracking-tight " +
          (accent ? "text-primary" : "text-foreground")
        }
      >
        {value}
      </div>
      {delta ? (
        <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-wider text-success">
          {delta}
        </div>
      ) : null}
    </Panel>
  );
}

export function AiBadge({ children = "AI Insight" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-primary/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-widest text-primary">
      <Sparkles className="size-2.5" /> {children}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-background">
      <div className="shimmer-bar absolute inset-0" />
      <div
        className="relative h-full rounded-full bg-primary"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
