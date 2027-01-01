import { Helmet } from "react-helmet-async";
import { useLanguage } from "@/hooks/useLanguage";
import { SITE } from "@/data/site";
import type { Language, Localized } from "@/types";

interface Props {
  title?: string;
  description?: string;
  path?: string;
  /** Absolute URL of a PNG/JPG (1200x630 works best for social cards) */
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Keep the page out of search results (404, internal pages) */
  noIndex?: boolean;
  /** Language of the content, when it can differ from the site's (an article without a translation) */
  language?: Language;
  /** Marks the page as an article for social networks */
  article?: { published: string; modified?: string | null; section?: string | undefined; tags?: string[] };
  /** Paths of the same content in both languages. Pass it only when both versions exist. */
  alternates?: Localized | undefined;
}

/** Per-page metadata: title, description, canonical, Open Graph, Twitter card. */
export function Seo({ title, description, path = "/", image, imageAlt, noIndex, language: contentLanguage, article, alternates }: Props) {
  const { t, language: siteLanguage } = useLanguage();
  const language = contentLanguage ?? siteLanguage;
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
      {alternates && <link rel="alternate" hrefLang="en" href={`${SITE.url}${alternates.en}`} />}
      {alternates && <link rel="alternate" hrefLang="bn" href={`${SITE.url}${alternates.bn}`} />}
      {alternates && <link rel="alternate" hrefLang="x-default" href={`${SITE.url}${alternates.en}`} />}
      <meta property="og:type" content={article ? "article" : "website"} />
      {article && <meta property="article:published_time" content={article.published} />}
      {article?.modified && <meta property="article:modified_time" content={article.modified} />}
      {article?.section && <meta property="article:section" content={article.section} />}
      {article?.tags?.map((tag) => <meta key={tag} property="article:tag" content={tag} />)}
      <meta property="og:site_name" content={t.brand.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={language === "bn" ? "bn_BD" : "en_US"} />
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {image && <meta property="og:image" content={image} />}
      {image && imageAlt && <meta property="og:image:alt" content={imageAlt} />}
      {image && <meta name="twitter:image" content={image} />}
    </Helmet>
  );
}
