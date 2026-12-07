import { useEffect, useId, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Heart, Menu } from "lucide-react";
import { Button, LanguageToggle, Logo } from "@/components/common";
import { MobileMenu } from "./MobileMenu";
import { DONATE_ITEM, NAV } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/utils/cn";
import { isPathActive } from "@/utils/nav";
import type { NavGroup, NavItem } from "@/types";

const linkClass = (overHero: boolean) =>
  cn(
    "relative inline-flex items-center gap-1 rounded-full px-3 py-2 text-[15px] font-semibold transition-colors",
    overHero ? "text-white/90 hover:text-white" : "text-forest/85 hover:text-forest",
  );

function Underline({ overHero }: { overHero: boolean }) {
  return (
    <motion.span
      layoutId="nav-underline"
      aria-hidden
      className={cn("absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full", overHero ? "bg-gold" : "bg-forest")}
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
    />
  );
}

function DesktopLink({ item, pathname, overHero }: { item: NavItem; pathname: string; overHero: boolean }) {
  const { t } = useLanguage();
  const active = isPathActive(pathname, item);
  return (
    <Link to={item.path} aria-current={active ? "page" : undefined} className={linkClass(overHero)}>
      {t.nav[item.key]}
      {active && <Underline overHero={overHero} />}
    </Link>
  );
}

function DesktopDropdown({ group, pathname, overHero }: { group: NavGroup; pathname: string; overHero: boolean }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const active = group.children.some((c) => isPathActive(pathname, c));

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)} className={linkClass(overHero)}>
        {t.nav[group.key]}
        <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} />
        {active && <Underline overHero={overHero} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            className="absolute left-0 top-full z-10 pt-3"
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
          >
            <ul className="min-w-56 rounded-xl bg-white p-2 shadow-lift ring-1 ring-forest/10">
              {group.children.map((c) => (
                <li key={c.key}>
                  <Link
                    to={c.path}
                    aria-current={isPathActive(pathname, c) ? "page" : undefined}
                    className={cn("block rounded-lg px-3 py-2.5 text-[15px] font-medium text-forest hover:bg-mist", isPathActive(pathname, c) && "bg-mist font-semibold")}
                  >
                    {t.nav[c.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const scrolled = useScrolled(24);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => setMenuOpen(false), [pathname]);

  // Transparent only at the very top of the home page (over the hero image).
  const overHero = pathname === "/" && !scrolled && !menuOpen;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300",
          overHero ? "bg-transparent" : "bg-paper/92 shadow-soft backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Logo tone={overHero ? "light" : "dark"} compact />

          <nav aria-label={t.nav.main} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((entry) => (
                <li key={entry.key}>
                  {"children" in entry ? (
                    <DesktopDropdown group={entry} pathname={pathname} overHero={overHero} />
                  ) : (
                    <DesktopLink item={entry} pathname={pathname} overHero={overHero} />
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageToggle tone={overHero ? "light" : "dark"} />
            <div className="hidden lg:block">
              <Button to={DONATE_ITEM.path} variant="gold" size="sm" leftIcon={<Heart aria-hidden className="h-4 w-4" />}>
                {t.nav.donateCta}
              </Button>
            </div>
            <button
              type="button"
              aria-label={t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen(true)}
              className={cn("grid h-11 w-11 place-items-center rounded-full lg:hidden", overHero ? "text-white hover:bg-white/15" : "text-forest hover:bg-forest/8")}
            >
              <Menu aria-hidden className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>
      {/* Sibling of <header>: backdrop-filter on the header would otherwise trap this fixed panel inside it. */}
      <MobileMenu id={menuId} open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
