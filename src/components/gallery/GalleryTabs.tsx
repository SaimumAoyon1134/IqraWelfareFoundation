import { Link, useLocation } from "react-router-dom";
import { Image, Video } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

/** Switches between the photo and video galleries. */
export function GalleryTabs() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const tabs = [
    { to: "/gallery", label: t.nav.photos, Icon: Image, active: pathname === "/gallery" },
    { to: "/gallery/videos", label: t.nav.videos, Icon: Video, active: pathname.startsWith("/gallery/videos") },
  ];
  return (
    <nav aria-label={t.galleryPage.tabsLabel} className="mb-8">
      <ul className="inline-flex gap-1 rounded-xl bg-white p-1 ring-1 ring-forest/15">
        {tabs.map(({ to, label, Icon, active }) => (
          <li key={to}>
            <Link to={to} aria-current={active ? "page" : undefined} className={cn("inline-flex min-h-10 items-center gap-2 rounded-lg px-4 sm:px-5 text-sm font-semibold transition-colors", active ? "bg-forest text-white" : "text-forest hover:bg-mist")}>
              <Icon aria-hidden className="h-4 w-4" />{label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
