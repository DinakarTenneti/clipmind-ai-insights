import { createFileRoute } from "@tanstack/react-router";
import { ClassroomDetailPage } from "@/components/classroom-detail";

export const Route = createFileRoute("/app/educator/classrooms/$id")({
  head: () => ({ meta: [{ title: "Educator Classroom Workspace — ClipMind AI" }] }),
  component: ClassroomDetailPage,
});
