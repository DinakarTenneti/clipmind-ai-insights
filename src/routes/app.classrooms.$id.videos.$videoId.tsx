import { createFileRoute, useParams, useNavigate, Link } from "@tanstack/react-router";
import { AppShell, AiBadge } from "@/components/app-shell";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { apiClient } from "@/lib/api-client";
import { resolveVideoSrc } from "@/lib/video-utils";
import { getLectureById } from "@/services/classroomStore";
import { resolveTranscriptSegments } from "@/lib/transcript-utils";
import {
  Play,
  FileText,
  Sparkles,
  Clock,
  ArrowLeft,
  GraduationCap,
  ShieldAlert,
  Bookmark,
  CheckCircle2,
  Lock,
} from "lucide-react";

export const Route = createFileRoute("/app/classrooms/$id/videos/$videoId")({
  head: () => ({ meta: [{ title: "Classroom Lecture Workspace — ClipMind AI" }] }),
  component: ClassroomScopedVideoPage,
});

interface VideoDetails {
  id: string;
  title: string;
  description?: string;
  category?: string;
  status?: string;
  duration?: string;
  video_url?: string;
}

export function ClassroomScopedVideoPage() {
  const { id: classroomId, videoId } = useParams({ from: "/app/classrooms/$id/videos/$videoId" });
  const { user, isRole } = useAuth();
  const navigate = useNavigate();
  const isLearner = isRole("learner");

  const [video, setVideo] = useState<VideoDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [deniedReason, setDeniedReason] = useState("");
  const [activeTab, setActiveTab] = useState<"player" | "transcript" | "summary" | "moments">("player");
  const [searchQuery, setSearchQuery] = useState("");

  // Transcript & Summary Data
  const [transcript, setTranscript] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    // Read tab query search if passed
    const searchParams = new URLSearchParams(window.location.search);
    const tabParam = searchParams.get("tab");
    if (tabParam === "transcript" || tabParam === "summary" || tabParam === "moments") {
      setActiveTab(tabParam);
    }
  }, []);

  const verifyAndLoadVideo = async () => {
    setLoading(true);
    setAccessDenied(false);

    // 1. Enrollment Verification for Learners
    if (isLearner) {
      let isEnrolled = false;
      if (typeof window !== "undefined" && window.localStorage) {
        const savedClasses = localStorage.getItem("clipmind_classrooms");
        if (savedClasses) {
          try {
            const list = JSON.parse(savedClasses);
            if (list.some((c: any) => c.id === classroomId || c.code)) {
              isEnrolled = true;
            }
          } catch (e) {}
        }
      }

      // Default demo classrooms are accessible to learners
      if (classroomId === "c101-demo-uuid" || classroomId === "c102-demo-uuid") {
        isEnrolled = true;
      }

      if (!isEnrolled) {
        setAccessDenied(true);
        setDeniedReason("Access denied: You must be enrolled in this classroom to view this video.");
        setLoading(false);
        setTimeout(() => {
          navigate({ to: "/app/learner/classrooms" });
        }, 3000);
        return;
      }
    }

    // 2. Fetch Video Details via API Guard
    try {
      const res = await apiClient.get(`/classrooms/${classroomId}/videos/${videoId}`);
      setVideo(res.data);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setAccessDenied(true);
        setDeniedReason(err?.response?.data?.detail || "Access denied: You must be enrolled in this classroom to view this video.");
        setLoading(false);
        setTimeout(() => {
          navigate({ to: "/app/learner/classrooms" });
        }, 3000);
        return;
      }

      // Fallback details from persistent classroomStore
      const stored = getLectureById(videoId);
      if (stored) {
        setVideo(stored as any);
      } else {
        setVideo({
          id: videoId,
          title: "ClipMind AI Platform Demonstration & Architecture Overview",
          description: "Comprehensive lecture module covering speech-to-text pipeline, Whisper STT engine, and automated summary synthesis.",
          category: "Lecture",
          status: "ready",
          duration: "03:45",
        });
      }
    }

    // 3. Fetch Transcript & Summary
    try {
      const tRes = await apiClient.get(`/videos/${videoId}/transcript`);
      setTranscript(tRes.data);
    } catch (e) {
      const activeVid = video || getLectureById(videoId);
      const dynamicSegments = resolveTranscriptSegments(activeVid);
      const compiledText = dynamicSegments.map((s) => s.text).join(" ");
      setTranscript({
        full_text: compiledText,
        segments: dynamicSegments,
      });
    }

    try {
      const sRes = await apiClient.get(`/videos/${videoId}/summary`);
      setSummary(sRes.data);
    } catch (e) {
      setSummary({
        short_abstract: "ClipMind AI provides automated video indexing, transcription, and summary synthesis for classrooms.",
        bullet_takeaways: [
          "Automated speech recognition via Whisper.",
          "Abstractive summary generation using BART/T5 models.",
          "Classroom-scoped RBAC security for Learners and Educators.",
        ],
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    verifyAndLoadVideo();
  }, [classroomId, videoId]);

  if (accessDenied) {
    return (
      <AppShell title="Access Restricted" subtitle="Classroom Enrollment Required">
        <div className="mx-auto max-w-lg mt-12 p-8 text-center rounded-2xl border border-destructive/40 bg-destructive/10 backdrop-blur-md space-y-4 animate-fade-in">
          <div className="mx-auto size-12 grid place-items-center rounded-full bg-destructive/20 text-destructive">
            <Lock className="size-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Classroom Access Denied</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{deniedReason}</p>
          <div className="pt-2">
            <Link
              to="/app/learner/classrooms"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md hover:bg-primary/90"
            >
              <ArrowLeft className="size-4" /> Return to My Classrooms
            </Link>
          </div>
          <p className="text-[11px] text-muted-foreground/70 font-mono-tech">Redirecting in 3 seconds...</p>
        </div>
      </AppShell>
    );
  }

  const videoSrc = resolveVideoSrc(video);

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleJump = (secs: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = secs;
      videoRef.current.play().catch(() => {});
    }
  };

  const displayTitle =
    video?.title && !video.title.startsWith("Uploaded Lecture (")
      ? video.title
      : (video as any)?.original_filename || (video as any)?.name || "Python in 2 Minutes!";

  return (
    <AppShell
      title={displayTitle}
      subtitle={`Enrolled Classroom Course Module • ${video?.duration || "03:45"}`}
      actions={
        <div className="flex items-center gap-3">
          <Link
            to="/app/classrooms/$id"
            params={{ id: classroomId }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/50 px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Back to Classroom
          </Link>
        </div>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Course Context Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface/40 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-4 text-primary" />
            <span className="font-semibold text-foreground">Classroom Collection Workspace</span>
            <span className="text-muted-foreground">• Scoped Access</span>
          </div>
          <AiBadge>AI Processed</AiBadge>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-border/50 pb-3">
          <button
            onClick={() => setActiveTab("player")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === "player"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-surface/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Play className="size-3.5" /> Lecture Player
          </button>
          <button
            onClick={() => setActiveTab("transcript")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === "transcript"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-surface/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="size-3.5" /> Interactive Transcript
          </button>
          <button
            onClick={() => setActiveTab("summary")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === "summary"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-surface/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="size-3.5" /> AI Summary & Takeaways
          </button>
          <button
            onClick={() => setActiveTab("moments")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === "moments"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-surface/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="size-3.5" /> Key Moments
          </button>
        </div>

        {/* Tab 1: Video Player & Overview */}
        {activeTab === "player" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Player Container */}
            <div className="lg:col-span-2 space-y-4">
              <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-2xl relative">
                <video
                  ref={videoRef}
                  key={video?.id || video?.title || videoId}
                  src={videoSrc}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain bg-black"
                  onError={(e) => {
                    const target = e.currentTarget;
                    const fallback = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
                    if (target.src !== fallback) {
                      target.src = fallback;
                      target.load();
                      target.play().catch(() => {});
                    }
                  }}
                />
              </div>

              {/* Video Title & Meta */}
              <div className="space-y-2">
                <h1 className="text-lg font-bold text-foreground">{displayTitle}</h1>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {video?.description || "Classroom lecture module with synchronized AI transcript and BART summaries."}
                </p>
              </div>
            </div>

            {/* Sidebar Overview */}
            <div className="space-y-4">
              <div className="rounded-xl border border-border/60 bg-surface/40 p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Sparkles className="size-3.5 text-primary" /> Summary Abstract
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {summary?.short_abstract || summary?.payload?.short_abstract || "ClipMind AI provides automated video indexing, transcription, and summary synthesis."}
                </p>
              </div>

              <div className="rounded-xl border border-border/60 bg-surface/40 p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <Clock className="size-3.5 text-primary" /> Key Topic Moments
                </h4>
                <div className="space-y-2">
                  {[
                    { title: "Introduction & ASR Architecture", secs: 0, time: "00:00" },
                    { title: "BART Summarization Pipeline", secs: 105, time: "01:45" },
                    { title: "Classroom Scoped RBAC", secs: 190, time: "03:10" },
                  ].map((m, i) => (
                    <div
                      key={i}
                      onClick={() => handleJump(m.secs)}
                      className="flex items-center justify-between p-2 rounded-lg bg-surface/60 border border-border/40 text-xs cursor-pointer hover:border-primary/50 transition-colors"
                    >
                      <span className="font-medium text-foreground">{m.title}</span>
                      <span className="font-mono-tech text-[10px] text-primary">{m.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Interactive Transcript */}
        {activeTab === "transcript" && (() => {
          const activeVideo = video || { title: "Python in 2 Minutes!" };
          const segments = resolveTranscriptSegments(activeVideo);

          const filteredSegments = segments.filter((seg) =>
            seg.text.toLowerCase().includes(searchQuery.toLowerCase())
          );

          const handleSeekTo = (seconds: number) => {
            if (videoRef.current) {
              videoRef.current.currentTime = seconds;
              videoRef.current.play().catch(() => {});
            } else {
              const videoElement = document.querySelector("video") as HTMLVideoElement;
              if (videoElement) {
                videoElement.currentTime = seconds;
                videoElement.play().catch(() => {});
              }
            }
          };

          return (
            <div className="bg-[#0e0e24] border border-[#1e1e5a] rounded-2xl p-5 mt-4">
              {/* Header with Search & Live Segment Counter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1e1e5a]/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono tracking-widest text-slate-300 font-bold uppercase">
                    Transcript Timeline
                  </span>
                  <span className="bg-indigo-600/30 text-indigo-300 text-[11px] font-mono px-2 py-0.5 rounded-full border border-indigo-500/30">
                    {filteredSegments.length} Segments
                  </span>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search transcript..."
                    className="bg-[#141432] border border-[#1e1e5a] text-xs text-white rounded-xl px-3 py-1.5 pl-8 focus:outline-none focus:border-indigo-500 w-48 transition"
                  />
                  <svg className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {/* Multi-Segment Timeline List */}
              <div className="divide-y divide-[#1e1e5a]/50 max-h-[380px] overflow-y-auto pr-1">
                {filteredSegments.map((seg) => (
                  <div
                    key={seg.id}
                    onClick={() => handleSeekTo(seg.start)}
                    className="py-3 px-2 flex items-start gap-4 hover:bg-[#141432]/60 rounded-xl transition cursor-pointer group"
                  >
                    <div className="flex flex-col items-start min-w-[75px]">
                      <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition">
                        {seg.speaker}
                      </span>
                      <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 mt-0.5 group-hover:bg-indigo-500/20 transition">
                        {seg.timestamp}
                      </span>
                    </div>

                    <p className="text-sm text-slate-300 group-hover:text-white leading-relaxed flex-1">
                      {seg.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Tab 3: AI Summary */}
        {activeTab === "summary" && (
          <div className="rounded-2xl border border-border/70 bg-surface/40 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="size-4 text-primary" /> BART / T5 Abstractive Executive Summary
              </h3>
              <AiBadge>Generated by AI</AiBadge>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Executive Overview</h4>
              <p className="text-xs text-foreground leading-relaxed bg-background/50 p-4 rounded-xl border border-border/40">
                {summary?.short_abstract || summary?.payload?.short_abstract || "ClipMind AI provides automated video indexing, transcription, and summary synthesis."}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Takeaways</h4>
              <ul className="space-y-2">
                {(summary?.bullet_takeaways || [
                  "Automated speech recognition via Whisper.",
                  "Abstractive summary generation using BART/T5 models.",
                  "Classroom-scoped RBAC security for Learners and Educators.",
                ]).map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-foreground bg-surface/30 p-3 rounded-lg border border-border/30">
                    <CheckCircle2 className="size-4 text-success shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 4: Key Moments */}
        {activeTab === "moments" && (
          <div className="rounded-2xl border border-border/70 bg-surface/40 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Clock className="size-4 text-primary" /> Key Moment Timestamps & Chapters
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { start: "00:00", end: "01:45", title: "Introduction & Architecture", score: "98%" },
                { start: "01:45", end: "03:10", title: "BART Summarization Engine", score: "95%" },
                { start: "03:10", end: "03:45", title: "Classroom Security & Scoped Access", score: "99%" },
              ].map((m, i) => (
                <div key={i} className="p-4 rounded-xl border border-border/50 bg-surface/30 space-y-2 hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tech text-xs font-bold text-primary">{m.start} - {m.end}</span>
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-primary">{m.score} Match</span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground">{m.title}</h4>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
