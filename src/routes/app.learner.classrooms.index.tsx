import { createFileRoute } from "@tanstack/react-router";
import { ClassroomsOverviewPage } from "./app.classrooms.index";

export const Route = createFileRoute("/app/learner/classrooms/")({
  head: () => ({ meta: [{ title: "Learner Classrooms — ClipMind AI" }] }),
  component: ClassroomsOverviewPage,
});
