import { Link } from "react-router-dom";
import { Seo } from "@/components/common/Seo";
import { useLanguage } from "@/hooks/useLanguage";

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-xl place-content-center px-6 text-center">
      <Seo title={t.common.notFoundTitle} noIndex />
      <h1 className="font-display text-4xl font-bold text-forest">{t.common.notFoundTitle}</h1>
      <p className="mt-3 text-ink/70">{t.common.notFoundText}</p>
      <Link to="/" className="mx-auto mt-8 rounded-full bg-forest px-6 py-3 font-semibold text-white hover:bg-forest-dark">
        {t.common.backHome}
      </Link>
    </div>
  );
}
