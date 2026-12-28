import { Button } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { useLanguage } from "@/hooks/useLanguage";

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-xl place-content-center px-6 text-center">
      <Seo title={t.common.notFoundTitle} noIndex />
      <h1 className="text-title text-forest">{t.common.notFoundTitle}</h1>
      <p className="mt-4 text-lead text-ink/75">{t.common.notFoundText}</p>
      <Button to="/" className="mx-auto mt-8">{t.common.backHome}</Button>
    </div>
  );
}
