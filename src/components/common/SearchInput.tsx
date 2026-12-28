import { useId } from "react";
import { Search, X } from "lucide-react";

interface Props { value: string; onChange: (v: string) => void; label: string; placeholder?: string; clearLabel: string }

export function SearchInput({ value, onChange, label, placeholder, clearLabel }: Props) {
  const id = useId();
  return (
    <div className="relative w-full max-w-md">
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-forest/60" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-12 w-full rounded-xl bg-white py-2 pl-12 pr-12 text-ink ring-1 ring-forest/45 transition-shadow placeholder:text-ink/60 hover:ring-forest/70 focus:ring-2 focus:ring-forest"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label={clearLabel} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-forest hover:bg-forest/8">
          <X aria-hidden className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
