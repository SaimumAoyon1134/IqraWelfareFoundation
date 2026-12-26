import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { useLanguage } from "@/hooks/useLanguage";

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useLanguage();
  return (
    <div role="alert" className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-soft ring-1 ring-forest/8">
      <AlertTriangle aria-hidden className="mx-auto h-8 w-8 text-gold" />
      <h3 className="text-h3 mt-3 text-forest">{t.common.errorTitle}</h3>
      {message && <p className="mt-2 text-ink/70">{message}</p>}
      {onRetry && <Button className="mt-5" size="sm" onClick={onRetry}>{t.common.retry}</Button>}
    </div>
  );
}

export function EmptyState({ message }: { message?: string }) {
  const { t } = useLanguage();
  return <p className="rounded-2xl bg-mist p-8 text-center text-ink/70">{message ?? t.common.empty}</p>;
}
