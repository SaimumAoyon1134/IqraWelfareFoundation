import { PageHero } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { OrgHierarchy } from "@/components/about";
import { useLanguage } from "@/hooks/useLanguage";

export default function OrganizationalBodyPage() {
  const { t } = useLanguage();
  return (
    <>
      <Seo title={t.nav.body} description={t.org.description} path="/organizational-body" />
      <PageHero title={t.nav.body} description={t.org.description} />
      <OrgHierarchy />
    </>
  );
}
