import { cn } from "@/utils/cn";

interface Props<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Single-select filter as a group of toggle buttons. */
export function FilterChips<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-10 rounded-full px-4 text-sm font-semibold transition-colors",
            value === o.value ? "bg-forest text-white" : "bg-white text-forest ring-1 ring-forest/20 hover:bg-mist",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
