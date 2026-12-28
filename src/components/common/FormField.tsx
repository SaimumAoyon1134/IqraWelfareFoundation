import type { ReactNode } from "react";

export const inputClass =
  "min-h-12 w-full rounded-xl bg-white px-4 py-3 text-ink ring-1 ring-forest/45 transition-shadow placeholder:text-ink/60 hover:ring-forest/70 focus:ring-2 focus:ring-forest aria-invalid:ring-2 aria-invalid:ring-red-700";

interface Props { id: string; label: string; error?: string; optionalLabel?: string; children: ReactNode }

/** Label + control + error. The control must set id, aria-invalid and aria-describedby={`${id}-error`}. */
export function FormField({ id, label, error, optionalLabel, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold text-forest">
        {label}{optionalLabel && <span className="ml-1 font-normal text-ink/60">{optionalLabel}</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
