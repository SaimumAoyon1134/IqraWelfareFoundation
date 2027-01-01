import type { Language } from "@/types";
import type { BlogArticle } from "@/types/blog";
import type { NewsItem } from "@/types/content";

const isRealImage = (src: string | null) => !!src && /^https?:\/\//.test(src);

/** Event for event items, NewsArticle for everything else. Callers skip sample content. */
export function newsSchema(item: NewsItem, language: Language, orgName: string): Record<string, unknown> {
  const base = {
    "@context": "https://schema.org",
    description: item.excerpt[language],
    ...(isRealImage(item.image) && { image: item.image }),
  };
  if (item.eventDate) {
    return {
      ...base,
      "@type": "Event",
      name: item.title[language],
      startDate: item.eventDate,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      ...(item.location && { location: { "@type": "Place", name: item.location[language] } }),
      organizer: { "@type": "NGO", name: orgName },
    };
  }
  return {
    ...base,
    "@type": "NewsArticle",
    headline: item.title[language],
    datePublished: item.date,
    inLanguage: language,
    publisher: { "@type": "NGO", name: orgName },
  };
}

export function blogSchema(a: BlogArticle, url: string, orgName: string): Record<string, unknown> {
  const publisher = { "@type": "NGO", name: orgName };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: url,
    headline: a.title,
    description: a.seo.description,
    inLanguage: a.language,
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    author: a.author ? { "@type": "Person", name: a.author } : publisher,
    publisher,
    ...(a.image && { image: a.image.url }),
    ...(a.category && { articleSection: a.category.name }),
    ...(a.tags.length > 0 && { keywords: a.tags.join(", ") }),
  };
}
