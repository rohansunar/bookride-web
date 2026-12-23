import type { Metadata } from "next";
import NoticeState from "@/src/components/ui/NoticeState";

export const metadata: Metadata = {
  title: "Page not found | WAYO Intercity",
};

// Rendered for any URL that matches no route, with a 404 status.
export default function NotFound() {
  return (
    <NoticeState
      icon="search"
      title="Page not found"
      message="The page you are looking for does not exist or has moved."
      action={{ href: "/", label: "Back to Home" }}
    />
  );
}
