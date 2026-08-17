import { createFileRoute } from "@tanstack/react-router";
import { ClassroomScopedVideoPage } from "./app.classrooms.$id.videos.$videoId";

export const Route = createFileRoute("/app/learner/classrooms/$classroomId/videos/$videoId")({
  head: () => ({ meta: [{ title: "Learner Classroom Lecture — ClipMind AI" }] }),
  component: ClassroomScopedVideoPage,
});
