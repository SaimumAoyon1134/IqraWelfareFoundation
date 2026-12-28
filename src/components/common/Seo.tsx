import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/hooks/useLanguage";
import { SITE } from "@/data/site";

interface Props {
  title?: string;
  description?: string;
  path?: string;
  /** Absolute URL of a PNG/JPG (1200x630 works best for social cards) */
  image?: string;
  /** Keep the page out of search results (404, internal pages) */
  noIndex?: boolean;
}

/** Per-page metadata: title, description, canonical, Open Graph, Twitter card. */
export function Seo({ title, description, path = "/", image, noIndex }: Props) {
  const { t, language } = useLanguage();
  const fullTitle = title ? `${title} | ${t.brand.name}` : `${t.brand.name} | ${t.brand.tagline}`;
  const desc = description ?? t.home.heroText;
  const url = `${SITE.url}${path}`;
  return (
    // <html lang> belongs to LanguageProvider alone: when Helmet managed it too, it was removed again on first load.
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={t.brand.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={language === "bn" ? "bn_BD" : "en_US"} />
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {image && <meta property="og:image" content={image} />}
      {image && <meta name="twitter:image" content={image} />}
    </Helmet>
  );
}
