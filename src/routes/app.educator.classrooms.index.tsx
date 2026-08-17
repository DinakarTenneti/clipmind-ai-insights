import { createFileRoute } from "@tanstack/react-router";
import { ClassroomsOverviewPage } from "./app.classrooms.index";

export const Route = createFileRoute("/app/educator/classrooms/")({
  head: () => ({ meta: [{ title: "Educator Classrooms — ClipMind AI" }] }),
  component: ClassroomsOverviewPage,
});
