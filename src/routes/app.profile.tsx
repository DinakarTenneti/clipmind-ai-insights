import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth, RoleType } from "@/context/AuthContext";
import { apiClient } from "@/lib/api-client";
import {
  User,
  Shield,
  History,
  KeyRound,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  FileText,
  Bookmark,
  Video,
  Globe,
  Lock,
  GraduationCap,
  VideoIcon,
  BookMarked
} from "lucide-react";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [
      { title: "User Profile & Role Switcher — ClipMind AI" },
      { name: "description", content: "Manage your user profile, active RBAC role, and account security." },
    ],
  }),
  component: ProfilePage,
});

interface ActivityItem {
  id: string;
  action: string;
  description: string;
  timestamp: string;
}

interface ProfileStats {
  videos_processed: number;
  transcripts_edited: number;
  bookmarks_saved: number;
  summaries_viewed: number;
}

function ProfilePage() {
  const { user, role, switchRole, updateProfile, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<"general" | "role" | "activity" | "security">("general");

  // Profile Edit State
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [bio, setBio] = useState(user?.bio || "AI Video Insight Analyst & Content Enthusiast.");
  const [prefLang, setPrefLang] = useState(user?.preferred_language || "en");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || "");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Stats State
  const [stats, setStats] = useState<ProfileStats>({
    videos_processed: 8,
    transcripts_edited: 4,
    bookmarks_saved: 12,
    summaries_viewed: 28,
  });

  // Role Switch State
  const [switchingRole, setSwitchingRole] = useState(false);
  const [roleMessage, setRoleMessage] = useState<string | null>(null);

  // Security State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdStatus, setPwdStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [updatingPwd, setUpdatingPwd] = useState(false);

  // Activity History State
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (user?.full_name) setFullName(user.full_name);
    fetchProfileData();
    fetchActivityHistory();
  }, [user?.id]);

  const fetchProfileData = async () => {
    try {
      const res = await apiClient.get("/users/profile");
      if (res.data) {
        if (res.data.full_name) setFullName(res.data.full_name);
        if (res.data.bio) setBio(res.data.bio);
        if (res.data.preferred_language) setPrefLang(res.data.preferred_language);
        if (res.data.avatar_url) setAvatarUrl(res.data.avatar_url);
        if (res.data.stats) setStats(res.data.stats);
      }
    } catch (err) {
      console.warn("Could not fetch detailed profile stats:", err);
    }
  };

  const fetchActivityHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await apiClient.get("/users/activity-history");
      if (Array.isArray(res.data)) {
        setActivities(res.data);
      }
    } catch (err) {
      console.warn("Could not load activity history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);
    try {
      await updateProfile({
        full_name: fullName,
        bio: bio,
        preferred_language: prefLang,
        avatar_url: avatarUrl,
      });
      setSaveStatus({ type: "success", message: "Profile settings saved successfully." });
    } catch (err: any) {
      setSaveStatus({ type: "error", message: err.message || "Failed to update profile settings." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRoleChange = async (targetRole: RoleType) => {
    setSwitchingRole(true);
    setRoleMessage(null);
    try {
      await switchRole(targetRole);
      setRoleMessage(`Successfully switched active context to ${targetRole.toUpperCase()} role.`);
    } catch (err: any) {
      setRoleMessage(`Role switch failed: ${err.message || "Unauthorized transition."}`);
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus(null);
    if (newPassword !== confirmPassword) {
      setPwdStatus({ type: "error", message: "New passwords do not match." });
      return;
    }
    setUpdatingPwd(true);
    try {
      await apiClient.put("/users/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPwdStatus({ type: "success", message: "Password updated successfully." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPwdStatus({
        type: "error",
        message: err.response?.data?.detail || "Password change failed. Check your current password.",
      });
    } finally {
      setUpdatingPwd(false);
    }
  };

  const getRoleBadgeColor = (r: string) => {
    const norm = r.toLowerCase();
    if (norm === "admin") return "bg-red-500/10 text-red-400 border-red-500/30";
    if (norm === "creator" || norm === "content_creator") return "bg-purple-500/10 text-purple-400 border-purple-500/30";
    if (norm === "educator") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    return "bg-primary/10 text-primary border-primary/30";
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Quick Profile Overview Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8 shadow-lg">
        <div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative flex size-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary/30 to-purple-600/30 text-2xl font-bold font-display text-primary shadow-glow border border-primary/30">
              {fullName ? fullName.slice(0, 2).toUpperCase() : user?.email?.slice(0, 2).toUpperCase() || "US"}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                  {fullName || "ClipMind User"}
                </h1>
                <span className={`rounded-full border px-3 py-0.5 text-xs font-mono-tech uppercase tracking-widest ${getRoleBadgeColor(role)}`}>
                  {role}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{user?.email || "user@clipmind.ai"}</p>
              <p className="mt-1 text-xs text-muted-foreground/80 font-mono-tech">
                Member since {new Date().getFullYear()} • Encrypted RBAC
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-all"
          >
            <LogOut className="size-4" /> Sign Out
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border/60 pt-6 sm:grid-cols-4">
          <div className="rounded-xl border border-border/40 bg-surface/40 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono-tech uppercase tracking-wider">
              <Video className="size-4 text-primary" /> Processed
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-foreground">
              {stats.videos_processed} <span className="text-xs font-normal text-muted-foreground">videos</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-surface/40 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono-tech uppercase tracking-wider">
              <FileText className="size-4 text-emerald-400" /> Transcripts
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-foreground">
              {stats.transcripts_edited} <span className="text-xs font-normal text-muted-foreground">edited</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-surface/40 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono-tech uppercase tracking-wider">
              <Bookmark className="size-4 text-purple-400" /> Bookmarks
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-foreground">
              {stats.bookmarks_saved} <span className="text-xs font-normal text-muted-foreground">saved</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-surface/40 p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono-tech uppercase tracking-wider">
              <Sparkles className="size-4 text-amber-400" /> Summaries
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-foreground">
              {stats.summaries_viewed} <span className="text-xs font-normal text-muted-foreground">synthesized</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-border overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "general"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className="size-4" /> General Profile
        </button>

        <button
          onClick={() => setActiveTab("role")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "role"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Shield className="size-4" /> Role & Permissions
        </button>

        <button
          onClick={() => setActiveTab("activity")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "activity"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <History className="size-4" /> Activity Feed
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
            activeTab === "security"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <KeyRound className="size-4" /> Security & Account
        </button>
      </div>

      {/* Tab 1: General Profile & Edit Form */}
      {activeTab === "general" && (
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight">Edit Profile Details</h3>
            <p className="text-sm text-muted-foreground">Update your personal information and headline.</p>
          </div>

          {saveStatus && (
            <div
              className={`flex items-center gap-3 rounded-lg border p-4 text-xs font-medium ${
                saveStatus.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-destructive/10 border-destructive/30 text-destructive"
              }`}
            >
              {saveStatus.type === "success" ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
              {saveStatus.message}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-5 max-w-2xl">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="e.g. Alex Kim"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full rounded-lg border border-border/50 bg-surface/20 px-4 py-2.5 text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                Bio / Headline
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="Share a brief overview of your specialization..."
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <Globe className="size-3.5" /> Preferred Language
                </label>
                <select
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="en">English (US)</option>
                  <option value="es">Spanish (Español)</option>
                  <option value="fr">French (Français)</option>
                  <option value="de">German (Deutsch)</option>
                  <option value="ja">Japanese (日本語)</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform disabled:opacity-50"
            >
              <Save className="size-4" /> {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Dynamic Role Switcher (RBAC Role Selection) */}
      {activeTab === "role" && (
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight">Dynamic RBAC Context Switcher</h3>
            <p className="text-sm text-muted-foreground">
              Select your active role to immediately adjust your workspace navigation permissions across the console.
            </p>
          </div>

          {roleMessage && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 p-4 text-xs font-medium text-primary">
              <CheckCircle2 className="size-4" /> {roleMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Learner Card */}
            <div
              onClick={() => handleRoleChange("learner")}
              className={`cursor-pointer rounded-2xl border p-6 transition-all relative overflow-hidden flex flex-col justify-between ${
                role === "learner"
                  ? "border-primary bg-primary/10 shadow-glow"
                  : "border-border bg-surface/40 hover:border-primary/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid size-12 place-items-center rounded-xl bg-primary/20 text-primary">
                    <BookMarked className="size-6" />
                  </div>
                  {role === "learner" && (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-primary-foreground">
                      Active
                    </span>
                  )}
                </div>
                <h4 className="mt-4 font-display text-lg font-bold">Learner</h4>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Browse video catalog, read AI summaries, view interactive transcripts with timestamp playback, and track bookmarks & history.
                </p>
              </div>
              <button
                disabled={switchingRole || role === "learner"}
                className="mt-6 w-full rounded-full border border-primary/40 bg-surface/60 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50"
              >
                {role === "learner" ? "Currently Active" : "Switch to Learner"}
              </button>
            </div>

            {/* Educator Card */}
            <div
              onClick={() => handleRoleChange("educator")}
              className={`cursor-pointer rounded-2xl border p-6 transition-all relative overflow-hidden flex flex-col justify-between ${
                role === "educator"
                  ? "border-emerald-500 bg-emerald-500/10 shadow-glow"
                  : "border-border bg-surface/40 hover:border-emerald-500/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid size-12 place-items-center rounded-xl bg-emerald-500/20 text-emerald-400">
                    <GraduationCap className="size-6" />
                  </div>
                  {role === "educator" && (
                    <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-black">
                      Active
                    </span>
                  )}
                </div>
                <h4 className="mt-4 font-display text-lg font-bold">Educator</h4>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Upload lecture modules, generate student takeaways, perform inline transcript editing, and monitor classroom metrics.
                </p>
              </div>
              <button
                disabled={switchingRole || role === "educator"}
                className="mt-6 w-full rounded-full border border-emerald-500/40 bg-surface/60 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all disabled:opacity-50"
              >
                {role === "educator" ? "Currently Active" : "Switch to Educator"}
              </button>
            </div>

            {/* Content Creator Card */}
            {(() => {
              const isCreatorRole = role === "creator" || (role as string) === "content_creator";
              return (
                <div
                  onClick={() => handleRoleChange("creator")}
                  className={`cursor-pointer rounded-2xl border p-6 transition-all relative overflow-hidden flex flex-col justify-between ${
                    isCreatorRole
                      ? "border-purple-500 bg-purple-500/10 shadow-glow"
                      : "border-border bg-surface/40 hover:border-purple-500/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="grid size-12 place-items-center rounded-xl bg-purple-500/20 text-purple-400">
                        <VideoIcon className="size-6" />
                      </div>
                      {isCreatorRole && (
                        <span className="rounded-full bg-purple-500 px-2.5 py-0.5 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <h4 className="mt-4 font-display text-lg font-bold">Content Creator</h4>
                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                      Full video ingestion pipeline, Whisper transcription, BART summaries, key moment highlight detection, and multi-format exports.
                    </p>
                  </div>
                  <button
                    disabled={switchingRole || isCreatorRole}
                    className="mt-6 w-full rounded-full border border-purple-500/40 bg-surface/60 py-2 text-xs font-semibold text-purple-400 hover:bg-purple-500 hover:text-white transition-all disabled:opacity-50"
                  >
                    {isCreatorRole ? "Currently Active" : "Switch to Creator"}
                  </button>
                </div>
              );
            })()}

          </div>

          <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 flex items-start gap-3">
            <Shield className="size-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <strong className="text-red-400 font-semibold">Administrator Role Protection:</strong> The <code className="text-red-300">ADMIN</code> role is restricted from public self-assignment for platform safety. Administration privileges are granted strictly via backend database seeder or the Admin Console.
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Activity History */}
      {activeTab === "activity" && (
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-6">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight">Recent Activity Feed</h3>
            <p className="text-sm text-muted-foreground">Chronological log of your recent operations and platform sessions.</p>
          </div>

          {loadingHistory ? (
            <div className="py-8 text-center text-xs text-muted-foreground font-mono-tech animate-pulse">
              Fetching activity stream...
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-border/50 bg-surface/30 p-4 transition-all hover:bg-surface/60">
                  <div className="flex items-center gap-4">
                    <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="size-5" />
                    </div>
                    <div>
                      <div className="font-display text-sm font-semibold text-foreground">{item.action}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                  </div>
                  <div className="font-mono-tech text-[10px] text-muted-foreground">
                    {new Date(item.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Security & Sign Out */}
      {activeTab === "security" && (
        <div className="space-y-6">
          {/* Change Password Card */}
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-6">
            <div>
              <h3 className="font-display text-xl font-bold tracking-tight">Change Password</h3>
              <p className="text-sm text-muted-foreground">Ensure your account uses a strong password.</p>
            </div>

            {pwdStatus && (
              <div
                className={`flex items-center gap-3 rounded-lg border p-4 text-xs font-medium ${
                  pwdStatus.type === "success"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-destructive/10 border-destructive/30 text-destructive"
                }`}
              >
                {pwdStatus.type === "success" ? <CheckCircle2 className="size-4" /> : <AlertCircle className="size-4" />}
                {pwdStatus.message}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-widest text-muted-foreground">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface/60 px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={updatingPwd}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform disabled:opacity-50"
              >
                <Lock className="size-4" /> {updatingPwd ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>

          {/* Danger Zone Card */}
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 md:p-8 space-y-4">
            <div>
              <h3 className="font-display text-xl font-bold tracking-tight text-destructive">Account Sign Out & Danger Zone</h3>
              <p className="text-sm text-muted-foreground">Manage session lifecycle and authentication credentials.</p>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-full border border-destructive/40 bg-destructive/20 px-6 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive hover:text-white transition-all"
              >
                <LogOut className="size-4" /> End Active Session & Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
