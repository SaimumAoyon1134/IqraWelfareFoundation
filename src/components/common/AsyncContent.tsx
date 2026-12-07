import type { ReactNode } from "react";
import { ErrorState } from "./ErrorState";
import { useLanguage } from "@/hooks/useLanguage";

interface Props {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  skeleton: ReactNode;
  children: ReactNode;
}

/** One place for the loading / error / content decision on API-driven sections. */
export function AsyncContent({ loading, error, onRetry, skeleton, children }: Props) {
  const { t } = useLanguage();
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (loading) {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">{t.common.loading}</span>
        {skeleton}
      </div>
    );
  }
  return <>{children}</>;
}
