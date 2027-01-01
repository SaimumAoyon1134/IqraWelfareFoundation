import { Bell, BookOpenText, CalendarDays, HeartHandshake, Newspaper, Plus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/common";
import { useAuth } from "@/hooks/useAuth";
import { Panel } from "./Panel";

const ACTIONS: { label: string; to: string; permission: string; icon: LucideIcon }[] = [
  { label: "Create blog", to: "/admin/blogs/new", permission: "blogs:create", icon: BookOpenText },
  { label: "Create news", to: "/admin/news/new", permission: "news:create", icon: Newspaper },
  { label: "Create notice", to: "/admin/notices/new", permission: "notices:create", icon: Bell },
  { label: "Create activity", to: "/admin/activities/new", permission: "activities:create", icon: HeartHandshake },
  { label: "Create event", to: "/admin/events/new", permission: "events:create", icon: CalendarDays },
];

/** Shortcuts for the roles that may create each kind of content. Renders nothing for roles that may create none. */
export function QuickActions() {
  const { can } = useAuth();
  const actions = ACTIONS.filter((a) => can(a.permission));
  if (actions.length === 0) return null;
  return (
    <Panel id="quick-title" title="Quick actions">
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-5">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Button key={a.to} to={a.to} variant="outline" className="w-full justify-start gap-4" leftIcon={<span className="relative"><Icon aria-hidden className="h-5 w-5" /><Plus aria-hidden className="absolute -right-2 -top-2 h-3.5 w-3.5 rounded-full bg-gold text-ink" /></span>}>
              {a.label}
            </Button>
          );
        })}
      </div>
    </Panel>
  );
}
