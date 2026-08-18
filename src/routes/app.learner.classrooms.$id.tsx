import { createFileRoute } from "@tanstack/react-router";
import { ClassroomDetailPage } from "@/components/classroom-detail";

export const Route = createFileRoute("/app/learner/classrooms/$id")({
  head: () => ({ meta: [{ title: "Learner Classroom Workspace — ClipMind AI" }] }),
  component: ClassroomDetailPage,
});
