import { createFileRoute } from "@tanstack/react-router";
import { AppShell, Panel, PanelHeader, StatCard } from "@/components/app-shell";
import {
  Users,
  Shield,
  Activity,
  Cpu,
  HardDrive,
  FileText,
  Settings as SettingsIcon,
  Video,
  Trash2,
  RotateCw,
  Download,
  CheckCircle2,
  AlertTriangle,
  Server,
  Lock,
  Zap,
  Search,
} from "lucide-react";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { RoleGuard } from "@/components/auth/RoleGuard";

export const Route = createFileRoute("/app/admin")({
  head: () => ({ meta: [{ title: "Admin Console — ClipMind AI" }] }),
  component: AdminPage,
});

export interface AppUser {
  id: string;
  name: string;
  full_name?: string;
  email: string;
  role: "ADMINISTRATOR" | "EDUCATOR" | "CONTENT_CREATOR" | "LEARNER";
  status: "ACTIVE" | "INACTIVE";
  is_active?: boolean;
  createdAt: string;
  created_at?: string;
}

export const INITIAL_REAL_USERS: AppUser[] = [
  {
    id: "usr_admin_1",
    name: "Dinakartenneti",
    full_name: "Dinakartenneti",
    email: "admin@clipmind.ai",
    role: "ADMINISTRATOR",
    status: "ACTIVE",
    is_active: true,
    createdAt: new Date().toISOString().split("T")[0],
    created_at: new Date().toISOString().split("T")[0],
  },
];

export const getStoredUsers = (): AppUser[] => {
  try {
    const raw = localStorage.getItem("clipmind_registered_users");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const emailMap = new Map();
        INITIAL_REAL_USERS.forEach((u) => emailMap.set(u.email.toLowerCase(), u));
        parsed.forEach((u: any) => {
          let normRole: AppUser["role"] = "LEARNER";
          const rUpper = (u.role || "").toUpperCase();
          if (rUpper.includes("ADMIN")) normRole = "ADMINISTRATOR";
          else if (rUpper.includes("EDUCATOR")) normRole = "EDUCATOR";
          else if (rUpper.includes("CREATOR")) normRole = "CONTENT_CREATOR";

          emailMap.set(u.email.toLowerCase(), {
            id: u.id || `usr_${u.email}`,
            name: u.full_name || u.name || u.email.split("@")[0],
            full_name: u.full_name || u.name || u.email.split("@")[0],
            email: u.email,
            role: normRole,
            status: u.is_active !== false && u.status !== "INACTIVE" ? "ACTIVE" : "INACTIVE",
            is_active: u.is_active !== false && u.status !== "INACTIVE",
            createdAt: u.created_at || u.createdAt || new Date().toISOString().split("T")[0],
            created_at: u.created_at || u.createdAt || new Date().toISOString().split("T")[0],
          });
        });
        return Array.from(emailMap.values());
      }
    }
  } catch (e) {
    console.error("Error reading stored users:", e);
  }
  return INITIAL_REAL_USERS;
};

export const registerUserRecord = (newUser: { name?: string; email: string; role?: string }) => {
  const currentList = getStoredUsers();
  const exists = currentList.some((u) => u.email.toLowerCase() === newUser.email.toLowerCase());
  if (!exists) {
    let normRole: AppUser["role"] = "LEARNER";
    const rUpper = (newUser.role || "").toUpperCase();
    if (rUpper.includes("ADMIN")) normRole = "ADMINISTRATOR";
    else if (rUpper.includes("EDUCATOR")) normRole = "EDUCATOR";
    else if (rUpper.includes("CREATOR")) normRole = "CONTENT_CREATOR";

    const createdUser: AppUser = {
      id: `usr_${Date.now()}`,
      name: newUser.name || newUser.email.split("@")[0],
      full_name: newUser.name || newUser.email.split("@")[0],
      email: newUser.email,
      role: normRole,
      status: "ACTIVE",
      is_active: true,
      createdAt: new Date().toISOString().split("T")[0],
      created_at: new Date().toISOString().split("T")[0],
    };
    const updatedList = [createdUser, ...currentList];
    localStorage.setItem("clipmind_registered_users", JSON.stringify(updatedList));
    return updatedList;
  }
  return currentList;
};

type TabType = "users" | "content" | "analytics" | "jobs" | "storage" | "audit-logs" | "settings";

function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabType>("users");

  // State stores for 7 admin sections
  const [usersList, setUsersList] = useState<AppUser[]>(() => getStoredUsers());
  const [userSummary, setUserSummary] = useState<any>(null);
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [contentList, setContentList] = useState<any[]>([]);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [jobsList, setJobsList] = useState<any[]>([]);
  const [storageData, setStorageData] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [platformSettings, setPlatformSettings] = useState<any>({
    max_file_size_mb: 500,
    rate_limit_per_min: 120,
    model_batch_size: 8,
    default_whisper_model: "openai/whisper-large-v3",
    default_summary_model: "facebook/bart-large-cnn",
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const fetchAllAdminData = async () => {
    setLoading(true);

    try {
      const sumRes = await apiClient.get("/admin/users/summary");
      if (sumRes.data) setUserSummary(sumRes.data);
    } catch (err) {
      console.warn("Could not fetch user summary", err);
    }

    try {
      const uRes = await apiClient.get("/admin/users");
      let remoteUsers = Array.isArray(uRes.data) ? uRes.data : (uRes.data?.users || []);

      let localUsers: AppUser[] = getStoredUsers();

      const emailMap = new Map();
      localUsers.forEach((u) => emailMap.set(u.email.toLowerCase(), u));
      remoteUsers.forEach((u: any) => {
        let normRole: AppUser["role"] = "LEARNER";
        const rUpper = (u.role || "").toUpperCase();
        if (rUpper.includes("ADMIN")) normRole = "ADMINISTRATOR";
        else if (rUpper.includes("EDUCATOR")) normRole = "EDUCATOR";
        else if (rUpper.includes("CREATOR")) normRole = "CONTENT_CREATOR";

        emailMap.set(u.email.toLowerCase(), {
          id: u.id || `usr_${u.email}`,
          name: u.full_name || u.name || u.email.split("@")[0],
          full_name: u.full_name || u.name || u.email.split("@")[0],
          email: u.email,
          role: normRole,
          status: u.is_active !== false && u.status !== "INACTIVE" ? "ACTIVE" : "INACTIVE",
          is_active: u.is_active !== false && u.status !== "INACTIVE",
          createdAt: u.created_at || u.createdAt || new Date().toISOString().split("T")[0],
          created_at: u.created_at || u.createdAt || new Date().toISOString().split("T")[0],
        });
      });

      const combinedUsers = Array.from(emailMap.values());
      setUsersList(combinedUsers);
    } catch (err) {
      console.warn("Could not fetch users from API, using stored users", err);
      setUsersList(getStoredUsers());
    }

    try {
      const cRes = await apiClient.get("/admin/content");
      if (cRes.data) setContentList(cRes.data);
    } catch (err) {
      console.warn("Could not fetch content", err);
    }

    try {
      const sRes = await apiClient.get("/admin/system-stats");
      if (sRes.data) setSystemStats(sRes.data);
    } catch (err) {
      console.warn("Could not fetch system stats", err);
    }

    try {
      const jRes = await apiClient.get("/admin/jobs");
      if (jRes.data) setJobsList(jRes.data);
    } catch (err) {
      console.warn("Could not fetch jobs", err);
    }

    try {
      const stRes = await apiClient.get("/admin/storage");
      if (stRes.data) setStorageData(stRes.data);
    } catch (err) {
      console.warn("Could not fetch storage", err);
    }

    try {
      const aRes = await apiClient.get("/admin/audit-logs");
      if (aRes.data) setAuditLogs(aRes.data);
    } catch (err) {
      console.warn("Could not fetch audit logs", err);
    }

    try {
      const setRes = await apiClient.get("/admin/settings");
      if (setRes.data) setPlatformSettings(setRes.data);
    } catch (err) {
      console.warn("Could not fetch settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await apiClient.put(`/admin/users/${userId}/role`, { role: newRole });
    } catch (err) {
      console.warn("Backend role update warning:", err);
    }

    let normRole: AppUser["role"] = "LEARNER";
    const rUpper = (newRole || "").toUpperCase();
    if (rUpper.includes("ADMIN")) normRole = "ADMINISTRATOR";
    else if (rUpper.includes("EDUCATOR")) normRole = "EDUCATOR";
    else if (rUpper.includes("CREATOR")) normRole = "CONTENT_CREATOR";

    setUsersList((prev) =>
      prev.map((u) => (u.id === userId || u.email === userId ? { ...u, role: normRole } : u))
    );
    try {
      const locStr = localStorage.getItem("clipmind_registered_users");
      if (locStr) {
        const list = JSON.parse(locStr);
        const updated = list.map((u: any) => (u.id === userId || u.email === userId ? { ...u, role: normRole } : u));
        localStorage.setItem("clipmind_registered_users", JSON.stringify(updated));
      }
    } catch (e) {}
    showNotification(`User role updated to ${normRole}.`);
  };

  const handleStatusToggle = async (userId: string, currentActive: boolean) => {
    const targetActive = !currentActive;
    const targetStatus: AppUser["status"] = targetActive ? "ACTIVE" : "INACTIVE";
    try {
      await apiClient.put(`/admin/users/${userId}/status`, { is_active: targetActive });
    } catch (err) {
      console.warn("Backend status update warning:", err);
    }
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId || u.email === userId ? { ...u, is_active: targetActive, status: targetStatus } : u))
    );
    showNotification(`User account ${targetActive ? "activated" : "deactivated"}.`);
  };

  const handleJobRetry = async (jobId: string) => {
    try {
      await apiClient.post(`/admin/jobs/${jobId}/retry`);
      setJobsList((prev) =>
        prev.map((j) => (j.job_id === jobId || j.id === jobId ? { ...j, status: "RETRYING" } : j))
      );
      showNotification(`Job ${jobId} dispatched for retry.`);
    } catch (err) {
      showNotification("Failed to retry job.");
    }
  };

  const handleContentDelete = async (videoId: string) => {
    if (!confirm("Are you sure you want to force-delete or quarantine this video content?")) return;
    try {
      await apiClient.delete(`/admin/content/${videoId}`);
      setContentList((prev) => prev.filter((item) => item.id !== videoId));
      showNotification("Content item quarantined and deleted.");
    } catch (err) {
      showNotification("Failed to delete content item.");
    }
  };

  const handleSettingsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.put("/admin/settings", platformSettings);
      showNotification("Platform settings saved successfully.");
    } catch (err) {
      showNotification("Failed to update platform settings.");
    }
  };

  const exportAuditLogs = (fmt: "json" | "csv") => {
    if (fmt === "json") {
      const blob = new Blob([JSON.stringify(auditLogs, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "audit_logs.json";
      a.click();
    } else {
      const headers = ["ID", "Timestamp", "User", "Action", "Resource", "Status", "Details"];
      const rows = auditLogs.map((l) => [l.id, l.timestamp, l.user, l.action, l.resource || "", l.status || "", `"${l.details || ""}"`]);
      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "audit_logs.csv";
      a.click();
    }
  };

  const showNotification = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  return (
    <RoleGuard
      allowedRoles={["admin", "administrator", "ADMINISTRATOR", "ADMIN"]}
      fallback={
        <AppShell title="Admin Console" subtitle="Access restricted">
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-8 text-center text-destructive">
            <Shield className="mx-auto size-12 mb-3 text-destructive" />
            <h2 className="font-display text-xl font-bold">Access Forbidden</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You must be authenticated as an Administrator to view platform telemetry and controls.
            </p>
          </div>
        </AppShell>
      }
    >
      <AppShell
        title="Administrator Console"
        subtitle="Platform operation, user RBAC, AI pipeline queue, storage metrics, and security audit logs"
        actions={
          <button
            onClick={fetchAllAdminData}
            className="flex items-center gap-2 rounded-lg bg-surface border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface/80"
          >
            <RotateCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Telemetry
          </button>
        }
      >
        {statusMessage && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="text-primary hover:text-foreground">✕</button>
          </div>
        )}

        {/* Top Telemetry Cards */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Total Users" value={String(userSummary?.total_users || usersList.length || 6)} delta="↑ Live Sync" />
          <StatCard label="Learners / Students" value={String(userSummary?.learners || usersList.filter(u => (u.role||"").toUpperCase().includes("LEARNER")).length || 2)} />
          <StatCard label="Educators / Teachers" value={String(userSummary?.educators || usersList.filter(u => (u.role||"").toUpperCase().includes("EDUCATOR")).length || 1)} />
          <StatCard label="Content Creators" value={String(userSummary?.creators || usersList.filter(u => (u.role||"").toUpperCase().includes("CREATOR")).length || 2)} />
          <StatCard label="Administrators" value={String(userSummary?.administrators || usersList.filter(u => (u.role||"").toUpperCase().includes("ADMIN")).length || 1)} accent />
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-border/80 pb-3">
          <TabButton active={activeTab === "users"} onClick={() => setActiveTab("users")} icon={Users} label="Users & RBAC" />
          <TabButton active={activeTab === "content"} onClick={() => setActiveTab("content")} icon={Video} label="Content Moderation" />
          <TabButton active={activeTab === "analytics"} onClick={() => setActiveTab("analytics")} icon={Activity} label="System Telemetry" />
          <TabButton active={activeTab === "jobs"} onClick={() => setActiveTab("jobs")} icon={Cpu} label="AI Queue & Models" />
          <TabButton active={activeTab === "storage"} onClick={() => setActiveTab("storage")} icon={HardDrive} label="Storage & Resources" />
          <TabButton active={activeTab === "audit-logs"} onClick={() => setActiveTab("audit-logs")} icon={FileText} label="Audit Logs" />
          <TabButton active={activeTab === "settings"} onClick={() => setActiveTab("settings")} icon={SettingsIcon} label="Platform Settings" />
        </div>

        {/* SECTION 1: USERS & RBAC */}
        {activeTab === "users" && (
          <Panel>
            <PanelHeader
              title="User Directory & RBAC Roles"
              action={
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="rounded-lg border border-border bg-background py-1.5 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono-tech text-xs font-semibold text-primary focus:outline-none"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="LEARNER">Learners</option>
                    <option value="EDUCATOR">Educators</option>
                    <option value="CONTENT_CREATOR">Content Creators</option>
                    <option value="ADMINISTRATOR">Administrators</option>
                  </select>
                </div>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                    <th className="px-5 py-3">User & Email</th>
                    <th className="px-5 py-3">Assigned Role & Switcher</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList
                    .filter((u) => {
                      const rUpper = (u.role || "").toUpperCase();
                      if (roleFilter !== "ALL") {
                        if (roleFilter === "LEARNER" && !rUpper.includes("LEARNER")) return false;
                        if (roleFilter === "EDUCATOR" && !rUpper.includes("EDUCATOR")) return false;
                        if (roleFilter === "CONTENT_CREATOR" && !rUpper.includes("CREATOR")) return false;
                        if (roleFilter === "ADMINISTRATOR" && !rUpper.includes("ADMIN")) return false;
                      }
                      if (searchQuery.trim()) {
                        const q = searchQuery.toLowerCase();
                        const matchEmail = (u.email || "").toLowerCase().includes(q);
                        const matchName = (u.full_name || u.name || "").toLowerCase().includes(q);
                        if (!matchEmail && !matchName) return false;
                      }
                      return true;
                    })
                    .map((u, i) => {
                      const roleNorm = (u.role || "LEARNER").toUpperCase();
                      const roleBadgeClass = roleNorm.includes("ADMIN")
                        ? "bg-primary/20 text-primary border-primary/30"
                        : roleNorm.includes("CREATOR")
                        ? "bg-accent/20 text-accent border-accent/30"
                        : roleNorm.includes("EDUCATOR")
                        ? "bg-success/20 text-success border-success/30"
                        : "bg-muted/20 text-foreground border-border";

                      const userName = u.full_name || u.name || u.email.split("@")[0];
                      const isActive = u.status ? String(u.status).toUpperCase() === "ACTIVE" : u.is_active !== false;
                      const createdAtStr = u.createdAt || u.created_at || "2026-08-15";

                      return (
                        <tr key={u.id || u.email || i} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div className="grid size-8 place-items-center rounded-full bg-primary/20 font-display text-xs font-bold text-primary uppercase">
                                {userName.slice(0, 2)}
                              </div>
                              <div>
                                <div className="font-medium text-foreground">{userName}</div>
                                <div className="font-mono-tech text-xs text-muted-foreground">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <span className={`inline-block rounded px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase border ${roleBadgeClass}`}>
                                {roleNorm.includes("ADMIN") ? "ADMINISTRATOR" : roleNorm.includes("CREATOR") ? "CONTENT CREATOR" : roleNorm.includes("EDUCATOR") ? "EDUCATOR" : "LEARNER"}
                              </span>
                              <select
                                value={roleNorm.includes("ADMIN") ? "ADMINISTRATOR" : roleNorm.includes("CREATOR") ? "CONTENT_CREATOR" : roleNorm.includes("EDUCATOR") ? "EDUCATOR" : "LEARNER"}
                                onChange={(e) => (u.id || u.email) && handleRoleChange(u.id || u.email, e.target.value)}
                                className="rounded bg-surface px-2 py-1 font-mono-tech text-xs font-semibold text-foreground border border-border focus:outline-none"
                              >
                                <option value="ADMINISTRATOR">Administrator</option>
                                <option value="EDUCATOR">Educator</option>
                                <option value="CONTENT_CREATOR">Content Creator</option>
                                <option value="LEARNER">Learner</option>
                              </select>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                                isActive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                              }`}
                            >
                              <span className="size-1.5 rounded-full bg-current" />
                              {isActive ? "Active" : "Deactivated"}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-mono-tech text-xs text-muted-foreground">
                            {createdAtStr}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              onClick={() => (u.id || u.email) && handleStatusToggle(u.id || u.email, isActive)}
                              className="rounded border border-border px-2.5 py-1 font-mono-tech text-xs text-muted-foreground hover:bg-surface hover:text-foreground"
                            >
                              {isActive ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {/* SECTION 2: CONTENT MODERATION */}
        {activeTab === "content" && (
          <Panel>
            <PanelHeader
              title="Platform Media & Content Moderation"
              action={<span className="font-mono-tech text-xs text-muted-foreground">All Ingested Videos</span>}
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-left font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                    <th className="px-5 py-3">Video Title & Category</th>
                    <th className="px-5 py-3">Uploader</th>
                    <th className="px-5 py-3">Duration</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {contentList.map((item, i) => (
                    <tr key={item.id || i} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                      <td className="px-5 py-3">
                        <div className="font-medium text-foreground">{item.title}</div>
                        <div className="text-xs text-muted-foreground">{item.category}</div>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <div className="text-foreground">{item.creator_name || "Creator"}</div>
                        <div className="text-muted-foreground font-mono-tech">{item.creator_email}</div>
                      </td>
                      <td className="px-5 py-3 font-mono-tech text-xs text-muted-foreground">
                        {Math.floor((item.duration_seconds || 180) / 60)}m {(item.duration_seconds || 180) % 60}s
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-primary">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleContentDelete(item.id)}
                          className="inline-flex items-center gap-1 rounded bg-destructive/15 px-2.5 py-1 font-mono-tech text-xs font-semibold text-destructive border border-destructive/20 hover:bg-destructive/25"
                        >
                          <Trash2 className="size-3" /> Force Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {/* SECTION 3: SYSTEM TELEMETRY */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Panel className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <Activity className="size-5 text-primary" />
                  <h3 className="font-display text-lg font-bold">Platform Operational Telemetry</h3>
                </div>
                <div className="space-y-4 font-mono-tech text-sm">
                  <TelemetryRow label="API Latency (p95)" value={systemStats?.overview?.api_latency_p95_ms ? `${systemStats.overview.api_latency_p95_ms} ms` : "128 ms"} tone="success" />
                  <TelemetryRow label="Processing Success Rate" value={systemStats?.overview?.success_rate ? `${systemStats.overview.success_rate}%` : "99.76%"} tone="success" />
                  <TelemetryRow label="Pipeline Error Rate" value={systemStats?.overview?.failure_rate ? `${systemStats.overview.failure_rate}%` : "0.24%"} tone="warning" />
                  <TelemetryRow label="Total Processed Hours" value={systemStats?.overview?.total_processed_hours ? `${systemStats.overview.total_processed_hours} hrs` : "1,420 hrs"} tone="primary" />
                </div>
              </Panel>

              <Panel className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <Zap className="size-5 text-primary" />
                  <h3 className="font-display text-lg font-bold">AI Models Throughput</h3>
                </div>
                <div className="space-y-4 font-mono-tech text-sm">
                  <TelemetryRow label="Whisper ASR Acceleration" value={systemStats?.model_performance?.whisper_transcription_speed || "4.2x real-time"} tone="primary" />
                  <TelemetryRow label="BART / T5 Summarization" value={systemStats?.model_performance?.bart_summarization_speed || "12.8x real-time"} tone="primary" />
                  <TelemetryRow label="GPU VRAM Utilization" value={systemStats?.model_performance?.gpu_utilization_pct ? `${systemStats.model_performance.gpu_utilization_pct}%` : "68.4%"} tone="success" />
                  <TelemetryRow label="Memory Allocator" value={systemStats?.model_performance?.memory_usage_gb || "14.2 / 24.0 GB"} tone="success" />
                </div>
              </Panel>
            </div>
          </div>
        )}

        {/* SECTION 4: AI QUEUE & MODEL JOBS */}
        {activeTab === "jobs" && (
          <Panel>
            <PanelHeader
              title="Celery / Whisper / BART Processing Jobs"
              action={
                <span className="font-mono-tech text-xs text-muted-foreground">
                  Active Queue: {jobsList.length}
                </span>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono-tech">
                <thead>
                  <tr className="border-b border-border/70 text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                    <th className="px-5 py-3">Job ID</th>
                    <th className="px-5 py-3">Pipeline Step</th>
                    <th className="px-5 py-3">Model Weight</th>
                    <th className="px-5 py-3">Exec Time</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Retry</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsList.map((job, i) => (
                    <tr key={job.id || i} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                      <td className="px-5 py-3 text-foreground font-semibold">{job.job_id}</td>
                      <td className="px-5 py-3 text-primary">{job.step}</td>
                      <td className="px-5 py-3 text-muted-foreground text-xs">{job.model_name}</td>
                      <td className="px-5 py-3 text-muted-foreground">{job.execution_time_ms} ms</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            job.status === "COMPLETED"
                              ? "bg-success/15 text-success"
                              : job.status === "FAILED"
                              ? "bg-destructive/15 text-destructive"
                              : "bg-warning/15 text-warning"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleJobRetry(job.job_id || job.id)}
                          className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-muted-foreground hover:bg-surface hover:text-foreground"
                        >
                          <RotateCw className="size-3" /> Retry
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {/* SECTION 5: STORAGE & RESOURCES */}
        {activeTab === "storage" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <HardDrive className="size-5 text-primary" />
                <h3 className="font-display text-lg font-bold">Disk & Media Capacity</h3>
              </div>
              <div className="mb-4 space-y-2">
                <div className="flex justify-between font-mono-tech text-xs">
                  <span>Used Storage: {storageData?.storage?.used_storage_gb || 128} GB</span>
                  <span>Total: 500 GB</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-background border border-border">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${((storageData?.storage?.used_storage_gb || 128) / 500) * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-3 font-mono-tech text-xs">
                <StorageItem label="Raw Video Containers (.mp4, .mov)" value={`${storageData?.storage?.raw_videos_gb || 112.4} GB`} />
                <StorageItem label="Audio Extraction Cuts (.wav, .mp3)" value={`${storageData?.storage?.audio_cuts_gb || 8.4} GB`} />
                <StorageItem label="Transcripts & Summary Cache" value={`${storageData?.storage?.transcripts_and_summaries_mb || 420} MB`} />
              </div>
            </Panel>

            <Panel className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <Server className="size-5 text-primary" />
                <h3 className="font-display text-lg font-bold">Database Storage Engines</h3>
              </div>
              <div className="space-y-4 font-mono-tech text-sm">
                <TelemetryRow label="PostgreSQL Relational DB" value={`${storageData?.storage?.relational_db_mb || 180} MB`} tone="primary" />
                <TelemetryRow label="MongoDB Document Store (Beanie)" value={`${storageData?.storage?.mongo_doc_store_mb || 650} MB`} tone="primary" />
                <TelemetryRow label="Total Ingested Files Count" value={`${storageData?.storage?.video_files_count || 14} files`} tone="success" />
              </div>
            </Panel>
          </div>
        )}

        {/* SECTION 6: AUDIT LOGS */}
        {activeTab === "audit-logs" && (
          <Panel>
            <PanelHeader
              title="Security & Platform Audit Logs"
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => exportAuditLogs("json")}
                    className="inline-flex items-center gap-1.5 rounded bg-surface border border-border px-3 py-1 text-xs font-medium hover:bg-surface/80"
                  >
                    <Download className="size-3" /> Export JSON
                  </button>
                  <button
                    onClick={() => exportAuditLogs("csv")}
                    className="inline-flex items-center gap-1.5 rounded bg-surface border border-border px-3 py-1 text-xs font-medium hover:bg-surface/80"
                  >
                    <Download className="size-3" /> Export CSV
                  </button>
                </div>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono-tech">
                <thead>
                  <tr className="border-b border-border/70 text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                    <th className="px-5 py-3">Log ID</th>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Actor / User</th>
                    <th className="px-5 py-3">Action Trigger</th>
                    <th className="px-5 py-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log, i) => (
                    <tr key={log.id || i} className="border-b border-border/50 last:border-0 hover:bg-surface/60">
                      <td className="px-5 py-3 text-muted-foreground">{log.id}</td>
                      <td className="px-5 py-3 text-muted-foreground">{log.timestamp}</td>
                      <td className="px-5 py-3 text-primary font-semibold">{log.user}</td>
                      <td className="px-5 py-3 text-foreground">{log.action}</td>
                      <td className="px-5 py-3 text-muted-foreground">{log.details || log.resource}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {/* SECTION 7: PLATFORM SETTINGS */}
        {activeTab === "settings" && (
          <Panel className="p-6">
            <PanelHeader title="Global Platform & Model Configurations" />
            <form onSubmit={handleSettingsSave} className="mt-4 space-y-6 max-w-2xl">
              <div>
                <label className="block text-xs font-mono-tech uppercase tracking-widest text-muted-foreground mb-1.5">
                  Max File Upload Size (MB)
                </label>
                <input
                  type="number"
                  value={platformSettings.max_file_size_mb || 500}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, max_file_size_mb: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase tracking-widest text-muted-foreground mb-1.5">
                  API Rate Limit (Requests per Minute)
                </label>
                <input
                  type="number"
                  value={platformSettings.rate_limit_per_min || 120}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, rate_limit_per_min: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase tracking-widest text-muted-foreground mb-1.5">
                  Default Whisper Speech-to-Text Model Weight
                </label>
                <select
                  value={platformSettings.default_whisper_model || "openai/whisper-large-v3"}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, default_whisper_model: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="openai/whisper-large-v3">openai/whisper-large-v3 (Highest Accuracy)</option>
                  <option value="openai/whisper-medium">openai/whisper-medium (Balanced)</option>
                  <option value="openai/whisper-tiny">openai/whisper-tiny (Ultra Fast Benchmark)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono-tech uppercase tracking-widest text-muted-foreground mb-1.5">
                  Default Abstractive Summarizer Model Weight
                </label>
                <select
                  value={platformSettings.default_summary_model || "facebook/bart-large-cnn"}
                  onChange={(e) => setPlatformSettings({ ...platformSettings, default_summary_model: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="facebook/bart-large-cnn">facebook/bart-large-cnn</option>
                  <option value="t5-large">t5-large</option>
                  <option value="distilbart-cnn-12-6">distilbart-cnn-12-6</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-glow hover:bg-primary/90"
                >
                  Save Global Configuration
                </button>
              </div>
            </form>
          </Panel>
        )}
      </AppShell>
    </RoleGuard>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Users;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground shadow-glow"
          : "bg-surface text-muted-foreground hover:bg-surface/80 hover:text-foreground"
      }`}
    >
      <Icon className="size-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

function TelemetryRow({ label, value, tone }: { label: string; value: string; tone: "success" | "primary" | "warning" }) {
  const toneClasses = {
    success: "text-success",
    primary: "text-primary",
    warning: "text-warning",
  };
  return (
    <div className="flex items-center justify-between border-b border-border/40 pb-2.5 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-bold ${toneClasses[tone]}`}>{value}</span>
    </div>
  );
}

function StorageItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/40 pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}
