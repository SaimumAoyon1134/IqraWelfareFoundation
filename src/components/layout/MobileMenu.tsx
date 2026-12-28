import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";
import { Button, LanguageToggle, Logo } from "@/components/common";
import { DONATE_ITEM, NAV } from "@/data/site";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLanguage } from "@/hooks/useLanguage";
import { useScrollLock } from "@/hooks/useScrollLock";
import { cn } from "@/utils/cn";
import { isPathActive } from "@/utils/nav";
import type { NavItem } from "@/types";

const list = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } } };
const row = { hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } };

function MobileLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const { t } = useLanguage();
  const active = isPathActive(pathname, item);
  return (
    <Link
      to={item.path}
      aria-current={active ? "page" : undefined}
      className={cn("block rounded-xl px-3 py-2.5 font-display text-2xl font-medium hover:bg-white/10", active ? "text-gold" : "text-white")}
    >
      {t.nav[item.key]}
    </Link>
  );
}

export function MobileMenu({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const { pathname } = useLocation();
  useFocusTrap(ref, open, onClose);
  useScrollLock(open);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id={id}
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.main}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-forest-dark text-white outline-none"
          initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-20 shrink-0 items-center justify-between px-5 sm:px-8">
            <Logo tone="light" compact />
            <button type="button" onClick={onClose} aria-label={t.nav.close} className="grid h-11 w-11 place-items-center rounded-xl text-white hover:bg-white/15">
              <X aria-hidden className="h-6 w-6" />
            </button>
          </div>

          <nav aria-label={t.nav.main} className="flex-1 px-5 pb-6 sm:px-8">
            <motion.ul variants={list} initial="hidden" animate="show" className="divide-y divide-white/10">
              {NAV.map((entry) => (
                <motion.li key={entry.key} variants={row} className="py-2">
                  {"children" in entry ? (
                    <>
                      <p className="px-3 pb-1 pt-4 text-sm font-semibold text-white/70">{t.nav[entry.key]}</p>
                      <ul>
                        {entry.children.map((c) => (
                          <li key={c.key}><MobileLink item={c} pathname={pathname} /></li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <MobileLink item={entry} pathname={pathname} />
                  )}
                </motion.li>
              ))}
            </motion.ul>
          </nav>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/15 px-5 py-5 sm:px-8">
            <LanguageToggle tone="light" />
            <Button to={DONATE_ITEM.path} variant="gold" leftIcon={<Heart aria-hidden className="h-5 w-5" />}>{t.nav.donateCta}</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
