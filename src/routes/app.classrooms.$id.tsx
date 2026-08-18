import { createFileRoute } from "@tanstack/react-router";
import { ClassroomDetailPage } from "@/components/classroom-detail";

export const Route = createFileRoute("/app/classrooms/$id")({
  head: () => ({ meta: [{ title: "Classroom Workspace — ClipMind AI" }] }),
  component: ClassroomDetailPage,
});
