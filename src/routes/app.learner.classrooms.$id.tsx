import { createFileRoute } from "@tanstack/react-router";
import { ClassroomDetailPage } from "./app.classrooms.$id";

export const Route = createFileRoute("/app/learner/classrooms/$id")({
  head: () => ({ meta: [{ title: "Learner Classroom Workspace — ClipMind AI" }] }),
  component: ClassroomDetailPage,
});
