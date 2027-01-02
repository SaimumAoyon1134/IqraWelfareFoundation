import {
  Bell, BadgeCheck, BookOpenText, CalendarDays, FilePlus2, FolderKanban, HeartHandshake, History, Images, LayoutDashboard, Megaphone, Newspaper, Tags, Users, Video, Wallet,
  type LucideIcon,
} from "lucide-react";

export const NAV_GROUPS = ["Overview", "Membership", "Blog management", "Content", "Fundraising"] as const;
export type NavGroup = (typeof NAV_GROUPS)[number];

export interface AdminNavItem {
  label: string;
  to: string;
  /** The menu entry is shown only to roles holding this permission (the server enforces access regardless). */
  permission: string;
  icon: LucideIcon;
  group: NavGroup;
  /** false: the screen is not built yet; the entry opens a short "coming next" page instead of a broken link */
  ready: boolean;
  /** Highlight only on this exact address (for a section whose other entries live below it) */
  end?: boolean;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Dashboard", to: "/admin", permission: "dashboard:read", icon: LayoutDashboard, group: "Overview", ready: true },
  { label: "Membership Management", to: "/admin/memberships", permission: "memberships:read", icon: BadgeCheck, group: "Membership", ready: true },
  { label: "All blogs", to: "/admin/blogs", permission: "blogs:read", icon: BookOpenText, group: "Blog management", ready: true, end: true },
  { label: "Create new blog", to: "/admin/blogs/new", permission: "blogs:create", icon: FilePlus2, group: "Blog management", ready: true },
  { label: "Categories", to: "/admin/blogs/categories", permission: "blogs:read", icon: Tags, group: "Blog management", ready: true },
  { label: "News", to: "/admin/news", permission: "news:read", icon: Newspaper, group: "Content", ready: true },
  { label: "Notices", to: "/admin/notices", permission: "notices:read", icon: Bell, group: "Content", ready: true },
  { label: "Activities", to: "/admin/activities", permission: "activities:read", icon: HeartHandshake, group: "Content", ready: true },
  { label: "Events", to: "/admin/events", permission: "events:read", icon: CalendarDays, group: "Content", ready: true },
  { label: "Projects", to: "/admin/projects", permission: "projects:read", icon: FolderKanban, group: "Content", ready: true },
  { label: "Photo gallery", to: "/admin/gallery", permission: "gallery:read", icon: Images, group: "Content", ready: true },
  { label: "Videos", to: "/admin/videos", permission: "videos:read", icon: Video, group: "Content", ready: true },
  { label: "Team members", to: "/admin/members", permission: "members:read", icon: Users, group: "Content", ready: true },
  { label: "History", to: "/admin/history", permission: "history:read", icon: History, group: "Content", ready: true },
  { label: "Campaigns", to: "/admin/campaigns", permission: "campaigns:read", icon: Megaphone, group: "Fundraising", ready: false },
  { label: "Donations", to: "/admin/donations", permission: "donations:read", icon: Wallet, group: "Fundraising", ready: false },
];
