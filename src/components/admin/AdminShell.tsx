import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { Badge, Button, LogoMark } from "@/components/common";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { ADMIN_NAV, NAV_GROUPS, type AdminNavItem } from "./adminNav";

// The site has one administrator account; the label is just a friendly name for that account's role.
const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Administrator", ADMIN: "Admin", EDITOR: "Editor", FINANCE_ADMIN: "Finance", VIEWER: "Viewer",
};

function NavList({ items }: { items: AdminNavItem[] }) {
  return (
    <nav aria-label="Admin sections" className="space-y-6">
      {NAV_GROUPS.map((group) => {
        const list = items.filter((i) => i.group === group);
        if (list.length === 0) return null;
        return (
          <div key={group}>
            <p className="px-3 text-sm font-semibold text-white/65">{group}</p>
            <ul className="mt-2 space-y-1">
              {list.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end ?? item.to === "/admin"}
                      className={({ isActive }) =>
                        cn(
                          "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 font-medium transition-colors",
                          isActive ? "bg-white/12 text-white [&>svg]:text-gold" : "text-white/80 hover:bg-white/8 hover:text-white",
                        )
                      }
                    >
                      <Icon aria-hidden className="h-5 w-5 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {!item.ready && <span className="rounded-lg bg-gold-soft px-2 py-0.5 text-[0.7rem] font-semibold text-ink">Soon</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <Link to="/admin" className="flex items-center gap-3 px-3 text-white">
      <LogoMark className="h-12 w-12" />
      <span className="font-display text-lg font-semibold leading-tight">Iqra Welfare<br />Foundation</span>
    </Link>
  );
}

/**
 * Frame for every admin screen: a sidebar on desktop, a slide-in menu on phones and tablets.
 * Menu entries appear only for roles holding the permission; the API enforces access on every request.
 */
export function AdminShell({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  const { profile, signOut, reauthRequired, can } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const items = ADMIN_NAV.filter((i) => can(i.permission));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  const signOutButton = (
    <Button variant="outline" size="sm" onClick={() => void signOut()} leftIcon={<LogOut aria-hidden className="h-4 w-4" />}>Sign out</Button>
  );

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-0 flex h-screen flex-col gap-8 overflow-y-auto bg-forest-dark px-4 py-6">
          <Brand />
          <NavList items={items} />
        </div>
      </aside>

      {/* Phone and tablet menu */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-forest-dark/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-8 overflow-y-auto bg-forest-dark px-4 py-6 shadow-lift">
            <div className="flex items-center justify-between pr-1">
              <Brand />
              <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-xl text-white hover:bg-white/10">
                <X aria-hidden className="h-6 w-6" />
              </button>
            </div>
            <NavList items={items} />
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-forest/12 bg-white">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-forest ring-1 ring-forest/20 hover:bg-mist lg:hidden"
            >
              <Menu aria-hidden className="h-6 w-6" />
            </button>
            <h1 className="min-w-0 flex-1 truncate font-display text-xl font-medium text-forest sm:text-2xl">{title}</h1>
            <div className="flex items-center gap-2 sm:gap-3">
              {actions}
              {profile && (
                <div className="hidden items-center gap-2 text-sm md:flex">
                  <span className="max-w-[10rem] truncate text-ink/75">{profile.name}</span>
                  <Badge tone="gold">{ROLE_LABEL[profile.role] ?? profile.role}</Badge>
                </div>
              )}
              <Link to="/" className="hidden items-center gap-1 text-sm font-semibold text-forest underline-offset-4 hover:underline sm:inline-flex">
                Website <ExternalLink aria-hidden className="h-4 w-4" />
              </Link>
              {signOutButton}
            </div>
          </div>
        </header>

        {reauthRequired && (
          <div role="alert" className="bg-gold-soft">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-ink sm:px-6 lg:px-10">
              <p>For your security, please sign in again to confirm this action.</p>
              <Button size="sm" onClick={() => void signOut()}>Sign in again</Button>
            </div>
          </div>
        )}

        <div className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</div>
        <p className="px-4 pb-8 text-center text-sm text-ink/70">Signing out ends your sessions on all devices.</p>
      </div>
    </div>
  );
}
