import { HomeView } from "@/components/home/HomeView";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Premium Office Chairs in Chennai | Best Homz",
  description: "Discover premium ergonomic, executive and modern office chairs at Best Homz. Start the New Year with comfortable seating for home offices and workspaces in Chennai.",
  path: "/",
  keywords: [
    "office chairs Chennai",
    "ergonomic office chairs Chennai",
    "executive office chairs",
    "premium office seating",
    "office furniture Chennai",
    "Best Homz Aminjikarai",
  ],
});

export default function HomePage() {
  return <HomeView />;
}
