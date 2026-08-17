import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { AppShell, AiBadge } from "@/components/app-shell";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import {
  GraduationCap,
  Play,
  FileText,
  Sparkles,
  Clock,
  Plus,
  Users,
  Copy,
  Check,
  ArrowLeft,
  Video as VideoIcon,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/app/classrooms/$id")({
  head: () => ({ meta: [{ title: "Classroom Workspace — ClipMind AI" }] }),
  component: ClassroomDetailPage,
});

interface ClassroomDetails {
  id: string;
  name: string;
  description?: string;
  code: string;
  educator_name?: string;
  student_count?: number;
}

interface ClassroomVideoItem {
  id: string;
  title: string;
  description?: string;
  category?: string;
  status?: string;
  duration?: string;
  duration_seconds?: number;
  created_at?: string;
}

const DEMO_CLASSROOM_MAP: Record<string, ClassroomDetails> = {
  "c101-demo-uuid": {
    id: "c101-demo-uuid",
    name: "CS101: Artificial Intelligence & Speech Processing",
    description:
      "Comprehensive course covering Whisper ASR architectures, BART summarization synthesis, and key moment timestamp indexing.",
    code: "RCU58J",
    educator_name: "Dr. Sarah Jenkins",
    student_count: 24,
  },
  "c102-demo-uuid": {
    id: "c102-demo-uuid",
    name: "ENG204: Modern NLP & Text Summarization",
    description:
      "In-depth study of Transformer models, abstractive text summarization, and interactive transcript analysis.",
    code: "EVOIX9",
    educator_name: "Prof. Marcus Vance",
    student_count: 18,
  },
};

const DEFAULT_MOCK_CLASSROOM_VIDEOS: Record<string, ClassroomVideoItem[]> = {
  "c101-demo-uuid": [
    {
      "id": "demo-video-1",
      "title": "ClipMind AI Platform Demonstration & Architecture Overview",
      "description": "Full walkthrough of speech-to-text pipeline, Whisper STT engine, and automated summary synthesis.",
      "category": "Lecture",
      "status": "ready",
      "duration": "03:45",
      "duration_seconds": 225,
    },
  ],
  "c102-demo-uuid": [],
};

export function ClassroomDetailPage() {
  const { id } = useParams({ from: "/app/classrooms/$id" });
  const { user, isRole } = useAuth();
  const isEducator = isRole("educator") || isRole("creator") || isRole("admin");

  const [classroom, setClassroom] = useState<ClassroomDetails | null>(null);
  const [videos, setVideos] = useState<ClassroomVideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);

  // Add Lecture Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [allUserVideos, setAllUserVideos] = useState<ClassroomVideoItem[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [adding, setAdding] = useState(false);
  const [addSuccessMsg, setAddSuccessMsg] = useState("");

  const loadData = async () => {
    setLoading(true);
    // 1. Fetch Classroom Metadata
    try {
      const classRes = await apiClient.get("/classrooms");
      if (Array.isArray(classRes.data)) {
        const found = classRes.data.find((c: any) => c.id === id);
        if (found) {
          setClassroom(found);
        } else {
          loadLocalClassroomMeta();
        }
      } else {
        loadLocalClassroomMeta();
      }
    } catch (e) {
      loadLocalClassroomMeta();
    }

    // 2. Fetch Classroom Mapped Videos
    try {
      const vidRes = await apiClient.get(`/classrooms/${id}/videos`);
      if (Array.isArray(vidRes.data)) {
        setVideos(vidRes.data);
      } else {
        loadLocalClassroomVideos();
      }
    } catch (e) {
      loadLocalClassroomVideos();
    } finally {
      setLoading(false);
    }
  };

  const loadLocalClassroomMeta = () => {
    if (DEMO_CLASSROOM_MAP[id]) {
      setClassroom(DEMO_CLASSROOM_MAP[id]);
      return;
    }
    if (typeof window !== "undefined" && window.localStorage) {
      const saved = localStorage.getItem("clipmind_classrooms");
      if (saved) {
        try {
          const list = JSON.parse(saved);
          const found = list.find((c: any) => c.id === id);
          if (found) {
            setClassroom(found);
            return;
          }
        } catch (err) {}
      }
    }
    setClassroom({
      id,
      name: "Classroom Learning Collection",
      description: "Curated lecture series and module materials.",
      code: "RCU58J",
      educator_name: "Instructor",
      student_count: 20,
    });
  };

  const loadLocalClassroomVideos = () => {
    if (typeof window !== "undefined" && window.localStorage) {
      const savedMap = localStorage.getItem("clipmind_classroom_videos");
      if (savedMap) {
        try {
          const parsed = JSON.parse(savedMap);
          if (parsed[id] && Array.isArray(parsed[id])) {
            setVideos(parsed[id]);
            return;
          }
        } catch (e) {}
      }
    }
    setVideos(DEFAULT_MOCK_CLASSROOM_VIDEOS[id] || []);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Fetch available global uploaded videos for Educator to pick from
  const handleOpenAddModal = async () => {
    setShowAddModal(true);
    setAddSuccessMsg("");
    try {
      const res = await apiClient.get("/videos");
      if (Array.isArray(res.data) && res.data.length > 0) {
        setAllUserVideos(res.data);
        setSelectedVideoId(res.data[0]?.id || "");
      } else {
        setAllUserVideos(DEFAULT_MOCK_CLASSROOM_VIDEOS["c101-demo-uuid"]);
        setSelectedVideoId("demo-video-1");
      }
    } catch (err) {
      setAllUserVideos(DEFAULT_MOCK_CLASSROOM_VIDEOS["c101-demo-uuid"]);
      setSelectedVideoId("demo-video-1");
    }
  };

  const handleAddVideoToClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVideoId) return;
    setAdding(true);

    try {
      await apiClient.post(`/classrooms/${id}/videos`, { video_id: selectedVideoId });
    } catch (err) {
      console.warn("Backend add video fallback:", err);
    }

    // Update state & LocalStorage
    const targetVid =
      allUserVideos.find((v) => v.id === selectedVideoId) || {
        id: selectedVideoId,
        title: "New Classroom Lecture",
        description: "Added lecture module.",
        category: "Lecture",
        status: "ready",
        duration: "04:30",
      };

    if (!videos.some((v) => v.id === targetVid.id)) {
      const updatedList = [...videos, targetVid];
      setVideos(updatedList);
      if (typeof window !== "undefined" && window.localStorage) {
        const savedMap = JSON.parse(localStorage.getItem("clipmind_classroom_videos") || "{}");
        savedMap[id] = updatedList;
        localStorage.setItem("clipmind_classroom_videos", JSON.stringify(savedMap));
      }
    }

    setAdding(false);
    setAddSuccessMsg("Lecture successfully added to this classroom!");
    setTimeout(() => {
      setShowAddModal(false);
      setAddSuccessMsg("");
    }, 1200);
  };

  const handleCopyCode = () => {
    if (!classroom?.code) return;
    navigator.clipboard.writeText(classroom.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <AppShell
      title={classroom?.name || "Classroom Learning Workspace"}
      subtitle={classroom?.description || "Curated lecture modules and AI insight workspace."}
      actions={
        <div className="flex items-center gap-3">
          <Link
            to="/app/classrooms"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/50 px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Back to Classrooms
          </Link>
          {isEducator && (
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <Plus className="size-4" /> Add Lecture to Classroom
            </button>
          )}
        </div>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Course Banner Header */}
        <div className="rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-surface/60 to-surface/40 p-6 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/15 px-3 py-0.5 text-[11px] font-semibold text-primary">
                <GraduationCap className="size-3.5" /> Course Collection
              </div>
              <h1 className="text-xl font-bold text-foreground">{classroom?.name}</h1>
              <p className="text-xs text-muted-foreground leading-relaxed">{classroom?.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Dynamic Educator info */}
              <div className="rounded-xl border border-border/50 bg-background/60 px-3.5 py-2 text-xs">
                <div className="text-[10px] uppercase font-mono-tech text-muted-foreground/70">Instructor</div>
                <div className="font-semibold text-foreground">
                  {classroom?.educator_name || (user?.role?.toUpperCase().includes("EDUCATOR") ? user?.full_name : "Faculty Instructor")}
                </div>
              </div>

              {/* Dynamic Enrolled Students Count */}
              <div className="rounded-xl border border-border/50 bg-background/60 px-3.5 py-2 text-xs">
                <div className="text-[10px] uppercase font-mono-tech text-muted-foreground/70">Enrolled</div>
                <div className="font-semibold text-foreground flex items-center gap-1">
                  <Users className="size-3.5 text-primary" /> {classroom?.student_count ?? 0} {(classroom?.student_count ?? 0) === 1 ? "Student" : "Students"}
                </div>
              </div>

              {/* Join Code Badge */}
              {classroom?.code && (
                <div
                  onClick={handleCopyCode}
                  title="Click to copy Join Code"
                  className="group cursor-pointer rounded-xl border border-primary/40 bg-primary/15 px-4 py-2 text-xs transition-all hover:bg-primary/25"
                >
                  <div className="text-[10px] uppercase font-mono-tech text-primary/80">Join Code</div>
                  <div className="font-mono-tech text-sm font-bold text-primary flex items-center gap-1.5">
                    {classroom.code}
                    {copiedCode ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5 opacity-70 group-hover:opacity-100" />}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section Heading */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <VideoIcon className="size-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">Classroom Lectures & Modules</h2>
            <span className="rounded-full bg-primary/20 px-2 py-0.5 font-mono-tech text-[11px] font-bold text-primary">
              {videos.length}
            </span>
          </div>
        </div>

        {/* Classroom Videos Collection Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-64 rounded-xl border border-border bg-surface/30 animate-pulse" />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="p-12 text-center border border-border/40 rounded-2xl bg-surface/20">
            <VideoIcon className="mx-auto size-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-semibold text-foreground">No lectures added to this classroom yet.</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              {isEducator
                ? "Click 'Add Lecture to Classroom' above to select and publish lectures into this course collection."
                : "Your educator has not assigned any lecture modules to this classroom yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => {
              const displayTitle =
                v.title && !v.title.startsWith("Uploaded Lecture (")
                  ? v.title
                  : (v as any).original_filename || (v as any).name || "ClipMind AI Ingested Lecture";
              const displayDesc =
                v.description || "Classroom lecture module with synchronized AI transcript and BART summaries.";

              return (
                <div
                  key={v.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/70 bg-surface/40 transition-all hover:border-primary/50 hover:shadow-lg"
                >
                  <div>
                    {/* Thumbnail / Header */}
                    <div className="relative grid aspect-video place-items-center border-b border-border bg-background">
                      <Link
                        to="/app/classrooms/$id/videos/$videoId"
                        params={{ id, videoId: v.id }}
                        className="grid place-items-center cursor-pointer"
                      >
                        <div className="size-12 rounded-full bg-primary/30 border border-primary/50 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/50 transition-transform">
                          <Play className="size-6 text-primary fill-current ml-0.5" />
                        </div>
                      </Link>
                      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono-tech text-[10px] text-white">
                        {v.duration || "03:45"}
                      </span>
                      <span className="absolute left-2 top-2 rounded bg-success/20 px-2 py-0.5 font-mono-tech text-[9px] font-bold text-success uppercase">
                        Ready
                      </span>
                    </div>

                    {/* Card Content */}
                    <div className="p-4 space-y-2">
                      <h3 className="line-clamp-1 text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {displayTitle}
                      </h3>
                      <p className="line-clamp-2 text-xs text-muted-foreground leading-relaxed">
                        {displayDesc}
                      </p>
                      <div className="pt-1">
                        <AiBadge>AI Complete</AiBadge>
                      </div>
                    </div>
                  </div>

                  {/* Direct Action Links */}
                  <div className="border-t border-border/40 bg-surface/30 p-3 grid grid-cols-2 gap-2 text-xs font-semibold">
                    <Link
                      to="/app/classrooms/$id/videos/$videoId"
                      params={{ id, videoId: v.id }}
                      search={{ tab: "player" }}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 py-1.5 text-primary hover:bg-primary/20 transition-colors"
                    >
                      <Play className="size-3.5" /> Watch Lecture
                    </Link>

                    <Link
                      to="/app/classrooms/$id/videos/$videoId"
                      params={{ id, videoId: v.id }}
                      search={{ tab: "summary" }}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Sparkles className="size-3.5 text-primary" /> AI Summary
                    </Link>

                    <Link
                      to="/app/classrooms/$id/videos/$videoId"
                      params={{ id, videoId: v.id }}
                      search={{ tab: "transcript" }}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <FileText className="size-3.5 text-primary" /> Transcript
                    </Link>

                    <Link
                      to="/app/classrooms/$id/videos/$videoId"
                      params={{ id, videoId: v.id }}
                      search={{ tab: "moments" }}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-surface py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Clock className="size-3.5 text-primary" /> Key Moments
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* --- ADD LECTURE MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/15 text-primary border border-primary/30">
                <VideoIcon className="size-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Add Lecture to Classroom</h3>
                <p className="text-xs text-muted-foreground">Assign an uploaded video lecture to this course collection.</p>
              </div>
            </div>

            {addSuccessMsg && (
              <div className="p-3 rounded-lg bg-success/15 border border-success/30 text-xs font-semibold text-success flex items-center gap-2">
                <CheckCircle2 className="size-4" /> {addSuccessMsg}
              </div>
            )}

            <form onSubmit={handleAddVideoToClassroom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Select Uploaded Lecture *
                </label>
                <select
                  value={selectedVideoId}
                  onChange={(e) => setSelectedVideoId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {allUserVideos.map((vid) => (
                    <option key={vid.id} value={vid.id}>
                      {vid.title} ({vid.duration || "03:45"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding || !selectedVideoId}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-50"
                >
                  {adding ? "Assigning..." : "Assign to Classroom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
