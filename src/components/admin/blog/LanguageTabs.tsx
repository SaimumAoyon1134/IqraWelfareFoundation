import { useRef, type KeyboardEvent } from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import type { Language } from "@/types";
import { cn } from "@/utils/cn";

const TABS: { value: Language; label: string; done: string; open: string }[] = [
  { value: "en", label: "English Content", done: "Completed", open: "Incomplete" },
  { value: "bn", label: "বাংলা কনটেন্ট", done: "সম্পূর্ণ", open: "অসম্পূর্ণ" },
];

/** English / Bangla switch with a completion mark on each. Arrow keys move between the tabs. */
export function LanguageTabs({ id, value, onChange, complete, problems }: { id: string; value: Language; onChange: (l: Language) => void; complete: Record<Language, boolean>; problems?: Record<Language, boolean> }) {
  const root = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next: Language = value === "en" ? "bn" : "en";
    onChange(next);
    root.current?.querySelector<HTMLElement>(`#${id}-tab-${next}`)?.focus();
  };
  return (
    <div ref={root} role="tablist" aria-label="Article language" onKeyDown={onKey} className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-mist p-1">
      {TABS.map((t) => {
        const active = value === t.value;
        const done = complete[t.value];
        return (
          <button
            key={t.value} type="button" role="tab" id={`${id}-tab-${t.value}`} aria-controls={`${id}-panel`} aria-selected={active} tabIndex={active ? 0 : -1} lang={t.value}
            onClick={() => onChange(t.value)}
            className={cn("flex min-h-11 items-center gap-2 rounded-lg px-4 py-1.5 font-semibold transition-colors", active ? "bg-white text-forest shadow-soft ring-1 ring-forest/10" : "text-ink/70 hover:text-forest")}
          >
            {t.label}
            <span className={cn("inline-flex items-center gap-1 text-xs", problems?.[t.value] ? "text-red-700" : done ? "text-forest" : "text-gold-deep")}>
              {done ? <CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> : <CircleDashed aria-hidden className="h-3.5 w-3.5" />}{done ? t.done : t.open}
            </span>
          </button>
        );
      })}
    </div>
  );
}
