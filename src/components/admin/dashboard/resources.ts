import { Bell, BookOpenText, CalendarDays, FolderKanban, HeartHandshake, Images, Megaphone, Newspaper, Video, type LucideIcon } from "lucide-react";

/** Display names and icons for the content types that can wait for approval. */
export const RESOURCE_INFO: Record<string, { label: string; icon: LucideIcon }> = {
  news: { label: "News", icon: Newspaper },
  blogs: { label: "Blog", icon: BookOpenText },
  events: { label: "Event", icon: CalendarDays },
  activities: { label: "Activity", icon: HeartHandshake },
  projects: { label: "Project", icon: FolderKanban },
  notices: { label: "Notice", icon: Bell },
  gallery: { label: "Photo", icon: Images },
  videos: { label: "Video", icon: Video },
  campaigns: { label: "Campaign", icon: Megaphone },
};
export const resourceInfo = (key: string) => RESOURCE_INFO[key] ?? { label: key, icon: Newspaper };
