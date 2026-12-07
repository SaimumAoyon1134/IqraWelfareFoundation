import { useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { OrganizationJsonLd } from "./OrganizationJsonLd";
import { RouteAnnouncer } from "./RouteAnnouncer";
import { ScrollProgress } from "./ScrollProgress";
import { AppRoutes } from "@/routes";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

/** Skip link, navbar, page content, footer. Pages render inside this single <main>. */
export function Layout() {
  const { t } = useLanguage();
  const isHome = useLocation().pathname === "/";
  return (
    <>
      <a href="#main" className="skip-link focus:top-4">{t.common.skip}</a>
      <OrganizationJsonLd />
      <RouteAnnouncer />
      <ScrollProgress />
      <Navbar />
      {/* Home has a full-bleed hero under the transparent navbar; other pages clear the fixed bar. */}
      <main id="main" tabIndex={-1} className={cn("min-h-screen outline-none", !isHome && "pt-20")}>
        <AppRoutes />
      </main>
      <Footer />
    </>
  );
}
