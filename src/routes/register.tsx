import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "./login";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — ClipMind AI" },
      { name: "description", content: "Create your ClipMind AI account and start decoding your video library." },
    ],
  }),
  component: () => <AuthLayout mode="register" />,
});
