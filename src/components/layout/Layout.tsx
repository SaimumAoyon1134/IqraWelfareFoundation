import { useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { OrganizationJsonLd } from "./OrganizationJsonLd";
import { RouteAnnouncer } from "./RouteAnnouncer";
import { ScrollProgress } from "./ScrollProgress";
import { AppRoutes } from "@/routes";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

/** Skip link, navbar, page content, footer. Pages render inside this single <main>. Admin screens get no public chrome. */
export function Layout() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  return (
    <>
      <a href="#main" className="skip-link focus:top-4">{t.common.skip}</a>
      <RouteAnnouncer />
      {!isAdmin && <OrganizationJsonLd />}
      {!isAdmin && <ScrollProgress />}
      {!isAdmin && <Navbar />}
      {/* Home has a full-bleed hero under the transparent navbar; other public pages clear the fixed bar. */}
      <main id="main" tabIndex={-1} className={cn("min-h-screen outline-none", !isHome && !isAdmin && "pt-20")}>
        <AppRoutes />
      </main>
      {!isAdmin && <Footer />}
    </>
  );
}
