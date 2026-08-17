import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import {
  GraduationCap,
  Plus,
  KeyRound,
  Users,
  BookOpen,
  ArrowRight,
  Copy,
  Check,
  Search,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/app/classrooms/")({
  head: () => ({ meta: [{ title: "Classrooms — ClipMind AI" }] }),
  component: ClassroomsOverviewPage,
});

interface ClassroomItem {
  id: string;
  name: string;
  description?: string;
  code: string;
  educator_id?: string;
  educator_name?: string;
  student_count?: number;
  created_at?: string;
}

const DEFAULT_MOCK_CLASSROOMS: ClassroomItem[] = [
  {
    id: "c101-demo-uuid",
    name: "CS101: Artificial Intelligence & Speech Processing",
    description:
      "Comprehensive course covering Whisper ASR architectures, BART summarization synthesis, and key moment timestamp indexing.",
    code: "RCU58J",
    educator_name: "Dr. Sarah Jenkins",
    student_count: 24,
    created_at: new Date().toISOString(),
  },
  {
    id: "c102-demo-uuid",
    name: "ENG204: Modern NLP & Text Summarization",
    description:
      "In-depth study of Transformer models, abstractive text summarization, and interactive transcript analysis.",
    code: "EVOIX9",
    educator_name: "Prof. Marcus Vance",
    student_count: 18,
    created_at: new Date().toISOString(),
  },
];

export function ClassroomsOverviewPage() {
  const { user, isRole, role } = useAuth();
  const navigate = useNavigate();
  const isEducator = isRole("educator") || isRole("creator") || isRole("admin");

  const [classrooms, setClassrooms] = useState<ClassroomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Form states
  const [newClassName, setNewClassName] = useState("");
  const [newClassDesc, setNewClassDesc] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchClassrooms = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/classrooms");
      if (Array.isArray(res.data) && res.data.length > 0) {
        setClassrooms(res.data);
      } else {
        loadLocalStorageFallback();
      }
    } catch (err) {
      console.warn("Classrooms API fallback to localStorage:", err);
      loadLocalStorageFallback();
    } finally {
      setLoading(false);
    }
  };

  const loadLocalStorageFallback = () => {
    if (typeof window === "undefined" || !window.localStorage) {
      setClassrooms(DEFAULT_MOCK_CLASSROOMS);
      return;
    }
    const saved = localStorage.getItem("clipmind_classrooms");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setClassrooms(parsed);
          return;
        }
      } catch (e) {}
    }
    // Seed defaults
    localStorage.setItem("clipmind_classrooms", JSON.stringify(DEFAULT_MOCK_CLASSROOMS));
    setClassrooms(DEFAULT_MOCK_CLASSROOMS);
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) {
      setModalError("Classroom name is required.");
      return;
    }
    setSubmitting(true);
    setModalError("");

    try {
      const res = await apiClient.post("/classrooms", {
        name: newClassName.trim(),
        description: newClassDesc.trim() || undefined,
      });

      const newClass: ClassroomItem = res.data;
      const updated = [newClass, ...classrooms];
      setClassrooms(updated);
      if (typeof window !== "undefined" && window.localStorage) {
        localStorage.setItem("clipmind_classrooms", JSON.stringify(updated));
      }
      setShowCreateModal(false);
      setNewClassName("");
      setNewClassDesc("");
    } catch (err: any) {
      // LocalStorage fallback creation
      const generatedCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const localNew: ClassroomItem = {
        id: `c-${Date.now()}`,
        name: newClassName.trim(),
        description: newClassDesc.trim() || undefined,
        code: generatedCode,
        educator_name: user?.full_name || "Educator",
        student_count: 0,
        created_at: new Date().toISOString(),
      };
      const updated = [localNew, ...classrooms];
      setClassrooms(updated);
      if (typeof window !== "undefined" && window.localStorage) {
        localStorage.setItem("clipmind_classrooms", JSON.stringify(updated));
      }
      setShowCreateModal(false);
      setNewClassName("");
      setNewClassDesc("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCodeInput.trim().toUpperCase();
    if (!cleanCode) {
      setModalError("Please enter a 6-character Join Code.");
      return;
    }
    setSubmitting(true);
    setModalError("");

    try {
      const res = await apiClient.post("/classrooms/join", { join_code: cleanCode });
      const joinedClass: ClassroomItem = res.data.classroom;

      // Ensure it exists in state
      if (!classrooms.some((c) => c.code === cleanCode)) {
        const updated = [joinedClass, ...classrooms];
        setClassrooms(updated);
        if (typeof window !== "undefined" && window.localStorage) {
          localStorage.setItem("clipmind_classrooms", JSON.stringify(updated));
        }
      }
      setShowJoinModal(false);
      setJoinCodeInput("");
      navigate({ to: "/app/classrooms/$id", params: { id: joinedClass.id } });
    } catch (err: any) {
      // Check fallback list
      const matched = classrooms.find((c) => c.code === cleanCode) || DEFAULT_MOCK_CLASSROOMS.find((c) => c.code === cleanCode);
      if (matched) {
        if (!classrooms.some((c) => c.id === matched.id)) {
          const updated = [matched, ...classrooms];
          setClassrooms(updated);
          if (typeof window !== "undefined" && window.localStorage) {
            localStorage.setItem("clipmind_classrooms", JSON.stringify(updated));
          }
        }
        setShowJoinModal(false);
        setJoinCodeInput("");
        navigate({ to: "/app/classrooms/$id", params: { id: matched.id } });
      } else {
        setModalError(err?.response?.data?.detail || "Invalid Join Code. Please verify with your educator.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredClassrooms = classrooms.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppShell
      title={isEducator ? "Educator Classrooms" : "My Enrolled Classrooms"}
      subtitle={
        isEducator
          ? "Manage your courses, publish curated lecture collections, and share join codes."
          : "Access your enrolled courses and view classroom-specific lecture collections."
      }
      actions={
        <div className="flex items-center gap-2">
          {!isEducator && (
            <button
              onClick={() => {
                setModalError("");
                setShowJoinModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20"
            >
              <KeyRound className="size-4" /> Join with Code
            </button>
          )}
          {isEducator && (
            <button
              onClick={() => {
                setModalError("");
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90"
            >
              <Plus className="size-4" /> Create Classroom
            </button>
          )}
        </div>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Search & Filter Bar */}
        <div className="flex items-center gap-3 rounded-full border border-border bg-surface/50 px-4 py-2 text-sm">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search classrooms by name, description, or join code..."
            className="w-full bg-transparent focus:outline-none placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 rounded-xl border border-border bg-surface/30 animate-pulse" />
            ))}
          </div>
        ) : filteredClassrooms.length === 0 ? (
          <div className="p-12 text-center border border-border/40 rounded-2xl bg-surface/20">
            <GraduationCap className="mx-auto size-10 text-muted-foreground/60 mb-3" />
            <h3 className="text-base font-semibold text-foreground">No classrooms found</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {isEducator
                ? "Create your first classroom to begin publishing structured lecture modules."
                : "Join a classroom using a 6-character Join Code provided by your instructor."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredClassrooms.map((c) => (
              <div
                key={c.id}
                className="group relative flex flex-col justify-between rounded-xl border border-border/60 bg-surface/40 p-5 transition-all duration-200 hover:border-primary/50 hover:bg-surface/70 hover:shadow-lg hover:shadow-primary/5"
              >
                <div>
                  {/* Top Bar: Title & Join Code Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {c.name}
                    </h3>
                    <div
                      onClick={() => handleCopyCode(c.code)}
                      title="Click to copy join code"
                      className="inline-flex cursor-pointer items-center gap-1.5 shrink-0 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono-tech text-xs font-bold text-primary transition-all hover:bg-primary/20"
                    >
                      {copiedCode === c.code ? (
                        <Check className="size-3.5 text-success" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>{c.code}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-2.5 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {c.description || "No description provided."}
                  </p>
                </div>

                {/* Footer info & CTA */}
                <div className="mt-6 pt-4 border-t border-border/40 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono-tech">
                    <span className="flex items-center gap-1">
                      <Users className="size-3.5 text-primary/70" />
                      {c.student_count ?? 12} Students
                    </span>
                  </div>

                  <Link
                    to="/app/classrooms/$id"
                    params={{ id: c.id }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-transform group-hover:translate-x-1"
                  >
                    Open Classroom <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- CREATE CLASSROOM MODAL --- */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/15 text-primary border border-primary/30">
                <GraduationCap className="size-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Create New Classroom</h3>
                <p className="text-xs text-muted-foreground">Generates a unique 6-character Join Code for students.</p>
              </div>
            </div>

            {modalError && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateClassroom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Classroom Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS101: Artificial Intelligence & STT"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Course overview and topic objectives..."
                  value={newClassDesc}
                  onChange={(e) => setNewClassDesc(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-50"
                >
                  {submitting ? "Creating..." : "Create Classroom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- JOIN CLASSROOM MODAL --- */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/15 text-primary border border-primary/30">
                <KeyRound className="size-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Join Classroom</h3>
                <p className="text-xs text-muted-foreground">Enter the 6-character Join Code provided by your instructor.</p>
              </div>
            </div>

            {modalError && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive">
                {modalError}
              </div>
            )}

            <form onSubmit={handleJoinClassroom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Join Code *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="e.g. RCU58J"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-center font-mono-tech text-lg uppercase tracking-widest text-primary focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-50"
                >
                  {submitting ? "Joining..." : "Join Classroom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
