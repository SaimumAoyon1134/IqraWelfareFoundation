import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "md" | "xl";
  /** Hide the visible title bar (for video / image lightboxes); title stays for screen readers. */
  hideTitle?: boolean;
}

/** Accessible modal: portal, Esc to close, focus trap, focus restore, scroll lock. */
export function Modal({ open, onClose, title, children, size = "md", hideTitle }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const nodes = ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
        >
          <div aria-hidden className="absolute inset-0 bg-forest-dark/75" onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn("relative max-h-[90vh] w-full overflow-auto rounded-2xl bg-white shadow-lift outline-none", size === "xl" ? "max-w-5xl" : "max-w-lg")}
            initial={{ opacity: 0, scale: 0.98, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={cn("flex items-center justify-between gap-4 px-6 pb-3 pt-5", hideTitle && "absolute right-0 top-0 z-10 p-2")}>
              <h2 id={titleId} className={cn("text-h3 text-forest", hideTitle && "sr-only")}>{title}</h2>
              <button type="button" onClick={onClose} aria-label={t.common.close} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-forest ring-1 ring-forest/15 hover:bg-forest hover:text-white">
                <X aria-hidden className="h-5 w-5" />
              </button>
            </div>
            <div className={cn(!hideTitle && "px-6 pb-6")}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
