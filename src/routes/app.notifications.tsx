import React, { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — ClipMind AI" }] }),
  component: NotificationsPage,
});

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  type: "upload" | "ai_ready" | "classroom" | "warning" | "report";
  targetRoute?: string;
  roles: ("LEARNER" | "EDUCATOR" | "CONTENT_CREATOR" | "ADMINISTRATOR")[];
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  // Learner-Focused Notifications
  {
    id: "notif_1",
    title: "New Lecture Available",
    description: "Instructor added 'Python in 2 Minutes!' to the Artificial Intelligence classroom.",
    time: "JUST NOW",
    unread: true,
    type: "classroom",
    targetRoute: "/app/learner/classrooms",
    roles: ["LEARNER"],
  },
  {
    id: "notif_2",
    title: "AI Study Summary Ready",
    description: "Interactive transcript and BART summary for 'SQL Explained in 100 Seconds' are ready to view.",
    time: "15 MIN AGO",
    unread: true,
    type: "ai_ready",
    targetRoute: "/app/videos/vid_102",
    roles: ["LEARNER"],
  },
  {
    id: "notif_3",
    title: "Classroom Enrollment Confirmed",
    description: "You successfully enrolled in 'Artificial Intelligence' with code EVOIX9.",
    time: "2 HOURS AGO",
    unread: false,
    type: "classroom",
    targetRoute: "/app/learner/classrooms",
    roles: ["LEARNER"],
  },

  // Educator & Creator Notifications
  {
    id: "notif_4",
    title: "Upload Complete",
    description: "Python in 2 Minutes! (28.4 MB) has been uploaded and queued for processing.",
    time: "JUST NOW",
    unread: true,
    type: "upload",
    targetRoute: "/app/processing",
    roles: ["EDUCATOR", "CONTENT_CREATOR"],
  },
  {
    id: "notif_5",
    title: "AI Pipeline Finished",
    description: "Whisper ASR and BART summarization completed for 'Java in 100 Seconds'.",
    time: "10 MIN AGO",
    unread: true,
    type: "ai_ready",
    targetRoute: "/app/summaries",
    roles: ["EDUCATOR", "CONTENT_CREATOR"],
  },
  {
    id: "notif_6",
    title: "Student Enrolled",
    description: "A new student enrolled in your Artificial Intelligence classroom using code EVOIX9.",
    time: "1 HOUR AGO",
    unread: false,
    type: "classroom",
    targetRoute: "/app/educator/classrooms",
    roles: ["EDUCATOR", "CONTENT_CREATOR", "ADMINISTRATOR"],
  },
];

export function NotificationsView() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Determine active user role
  const rawRole = (
    user?.role ||
    (typeof window !== "undefined" ? localStorage.getItem("clipmind_active_role") || "LEARNER" : "LEARNER")
  ).toUpperCase();

  const activeRole = rawRole.includes("EDUCATOR")
    ? "EDUCATOR"
    : rawRole.includes("CREATOR")
    ? "CONTENT_CREATOR"
    : "LEARNER";

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const matched = DEFAULT_NOTIFICATIONS.filter((n) =>
      n.roles.includes(activeRole as any)
    );
    return matched.length > 0 ? matched : DEFAULT_NOTIFICATIONS;
  });

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleItemClick = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    if (item.targetRoute) {
      navigate({ to: item.targetRoute as any });
    }
  };

  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "classroom":
        return <span className="text-indigo-400">🎓</span>;
      case "ai_ready":
        return <span className="text-cyan-400">✨</span>;
      case "upload":
        return <span className="text-emerald-400">📤</span>;
      default:
        return <span className="text-amber-400">🔔</span>;
    }
  };

  return (
    <AppShell
      title="Notifications"
      subtitle={
        activeRole === "LEARNER"
          ? "Updates on your enrolled classrooms, new lectures, and AI study guides"
          : "Updates from your uploads, AI pipeline runs, and student enrollments"
      }
      actions={
        <button
          onClick={handleMarkAllRead}
          className="bg-[#141432] hover:bg-[#1e1e5a] text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl border border-[#1e1e5a] transition cursor-pointer"
        >
          Mark all as read
        </button>
      }
    >
      <div className="p-6 space-y-6 text-white min-h-screen bg-[#0a0a1a]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider">
              ClipMind Console
            </span>
            <h1 className="text-2xl font-bold text-white mt-1">Notifications</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeRole === "LEARNER"
                ? "Updates on your enrolled classrooms, new lectures, and AI study guides"
                : "Updates from your uploads, AI pipeline runs, and student enrollments"}
            </p>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="bg-[#141432] hover:bg-[#1e1e5a] text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl border border-[#1e1e5a] transition cursor-pointer"
          >
            Mark all as read
          </button>
        </div>

        {/* Notification List */}
        <div className="bg-[#141432]/60 border border-[#1e1e5a] rounded-2xl divide-y divide-[#1e1e5a]/60 overflow-hidden">
          {notifications.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No new notifications.</div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`p-4 flex items-start justify-between gap-4 hover:bg-[#1e1e5a]/40 transition cursor-pointer ${
                  item.unread ? "bg-[#141432]" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#0a0a1a] border border-[#1e1e5a] flex items-center justify-center text-base">
                    {getIcon(item.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                      {item.unread && (
                        <span className="h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-indigo-500/20" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.description}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono text-slate-400 uppercase whitespace-nowrap">
                  {item.time}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}

export function NotificationsPage() {
  return <NotificationsView />;
}
