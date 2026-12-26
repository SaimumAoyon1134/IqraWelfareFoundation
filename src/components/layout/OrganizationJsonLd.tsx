import { JsonLd } from "@/components/common/JsonLd";
import { SITE, SOCIALS } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";

/** Site-wide Organization + WebSite data. Contact fields appear only when verified values exist. */
export function OrganizationJsonLd() {
  const { t } = useLanguage();
  const sameAs = SOCIALS.filter((s) => s.url).map((s) => s.url);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "NGO",
            "@id": `${SITE.url}/#organization`,
            name: t.brand.name,
            slogan: t.brand.tagline,
            url: SITE.url,
            logo: `${SITE.url}/logo-512.png`,
            ...(sameAs.length > 0 && { sameAs }),
            ...(SITE.email && { email: SITE.email }),
            ...(SITE.phone && { telephone: SITE.phone }),
            ...(SITE.address && { address: { "@type": "PostalAddress", streetAddress: SITE.address } }),
          },
          { "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: t.brand.name, inLanguage: ["en", "bn"], publisher: { "@id": `${SITE.url}/#organization` } },
        ],
      }}
    />
  );
}
