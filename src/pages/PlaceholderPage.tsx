import { Link } from "react-router-dom";
import { Seo } from "@/components/common/Seo";
import { useLanguage } from "@/hooks/useLanguage";
import type { PageKey } from "@/types";

export default function PlaceholderPage({ pageKey, path }: { pageKey: PageKey; path: string }) {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-3xl px-6 py-32">
      <Seo title={t.nav[pageKey]} path={path} />
      <h1 className="font-display text-4xl font-bold text-forest">{t.nav[pageKey]}</h1>
      <p className="mt-4 text-ink/70">{t.common.comingSoon}</p>
      <Link to="/" className="mt-8 inline-block font-semibold text-forest underline underline-offset-4">
        {t.common.backHome}
      </Link>
    </div>
  );
}
