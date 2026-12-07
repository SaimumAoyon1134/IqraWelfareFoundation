import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { PageLoader } from "@/components/common/PageLoader";
import { ALL_PAGES } from "@/data/site";
import type { PageKey } from "@/types";

// Route-based code splitting: each page is its own chunk.
const HomePage = lazy(() => import("@/pages/HomePage"));
const PlaceholderPage = lazy(() => import("@/pages/PlaceholderPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const OrganizationalBodyPage = lazy(() => import("@/pages/OrganizationalBodyPage"));
const ActivitiesPage = lazy(() => import("@/pages/ActivitiesPage"));
const ActivityDetailPage = lazy(() => import("@/pages/ActivityDetailPage"));
const NewsPage = lazy(() => import("@/pages/NewsPage"));
const NewsDetailPage = lazy(() => import("@/pages/NewsDetailPage"));
const NoticesPage = lazy(() => import("@/pages/NoticesPage"));
const GalleryPage = lazy(() => import("@/pages/GalleryPage"));
const VideoGalleryPage = lazy(() => import("@/pages/VideoGalleryPage"));
const DonationPage = lazy(() => import("@/pages/DonationPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const DesignSystemPage = lazy(() => import("@/pages/DesignSystemPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

/** Pages built so far; everything else renders the placeholder until its phase. */
const PAGES: Partial<Record<PageKey, LazyExoticComponent<ComponentType>>> = {
  about: AboutPage,
  body: OrganizationalBodyPage,
  activities: ActivitiesPage,
  news: NewsPage,
  notices: NoticesPage,
  photos: GalleryPage,
  videos: VideoGalleryPage,
  donate: DonationPage,
  contact: ContactPage,
};

function renderPage(key: PageKey, path: string) {
  const Page = PAGES[key];
  return Page ? <Page /> : <PlaceholderPage pageKey={key} path={path} />;
}

export function AppRoutes() {
  const location = useLocation();
  return (
    <ErrorBoundary resetKey={location.pathname}>
      {/* mode="wait": old page fades out, then the new one fades in. Scroll resets after the exit. */}
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              {ALL_PAGES.filter((p) => p.key !== "home").map((p) => (
                <Route key={p.key} path={p.path} element={renderPage(p.key, p.path)} />
              ))}
              <Route path="/activities/:slug" element={<ActivityDetailPage />} />
              <Route path="/news/:slug" element={<NewsDetailPage />} />
              <Route path="/design-system" element={<DesignSystemPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </ErrorBoundary>
  );
}
