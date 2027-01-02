import { Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { PageLoader } from "@/components/common/PageLoader";
import { ALL_PAGES } from "@/data/site";
import type { PageKey } from "@/types";
import { lazyPage } from "@/utils/lazyPage";

// Route-based code splitting: each page is its own chunk.
const HomePage = lazyPage(() => import("@/pages/HomePage"));
const PlaceholderPage = lazyPage(() => import("@/pages/PlaceholderPage"));
const AboutPage = lazyPage(() => import("@/pages/AboutPage"));
const OrganizationalBodyPage = lazyPage(() => import("@/pages/OrganizationalBodyPage"));
const ActivitiesPage = lazyPage(() => import("@/pages/ActivitiesPage"));
const ActivityDetailPage = lazyPage(() => import("@/pages/ActivityDetailPage"));
const NewsPage = lazyPage(() => import("@/pages/NewsPage"));
const NewsDetailPage = lazyPage(() => import("@/pages/NewsDetailPage"));
const BlogPage = lazyPage(() => import("@/pages/BlogPage"));
const BlogDetailPage = lazyPage(() => import("@/pages/BlogDetailPage"));
const NoticesPage = lazyPage(() => import("@/pages/NoticesPage"));
const GalleryPage = lazyPage(() => import("@/pages/GalleryPage"));
const VideoGalleryPage = lazyPage(() => import("@/pages/VideoGalleryPage"));
const DonationPage = lazyPage(() => import("@/pages/DonationPage"));
const ContactPage = lazyPage(() => import("@/pages/ContactPage"));
const MembershipPage = lazyPage(() => import("@/pages/MembershipPage"));
const MembershipTermsPage = lazyPage(() => import("@/pages/MembershipTermsPage"));
const MembersPage = lazyPage(() => import("@/pages/MembersPage"));
const DonationResultPage = lazyPage(() => import("@/pages/DonationResultPage"));
const AdminLoginPage = lazyPage(() => import("@/pages/admin/AdminLoginPage"));
const AdminDashboardPage = lazyPage(() => import("@/pages/admin/AdminDashboardPage"));
const AdminPlaceholderPage = lazyPage(() => import("@/pages/admin/AdminPlaceholderPage"));
const AdminSectionPage = lazyPage(() => import("@/pages/admin/AdminSectionPage"));
const AdminNewsListPage = lazyPage(() => import("@/pages/admin/AdminNewsPages").then((m) => ({ default: m.AdminNewsListPage })));
const AdminNewsEditPage = lazyPage(() => import("@/pages/admin/AdminNewsPages").then((m) => ({ default: m.AdminNewsEditPage })));
const AdminNoticesListPage = lazyPage(() => import("@/pages/admin/AdminNewsPages").then((m) => ({ default: m.AdminNoticesListPage })));
const AdminNoticeEditPage = lazyPage(() => import("@/pages/admin/AdminNewsPages").then((m) => ({ default: m.AdminNoticeEditPage })));
const AdminBlogListPage = lazyPage(() => import("@/pages/admin/AdminBlogListPage"));
const AdminBlogEditPage = lazyPage(() => import("@/pages/admin/AdminBlogEditPage"));
const AdminBlogCategoriesPage = lazyPage(() => import("@/pages/admin/AdminBlogCategoriesPage"));
const AdminMembershipsPage = lazyPage(() => import("@/pages/admin/AdminMembershipsPage"));
const AdminMembershipPage = lazyPage(() => import("@/pages/admin/AdminMembershipPage"));
const AdminSignaturesPage = lazyPage(() => import("@/pages/admin/AdminSignaturesPage"));
const DesignSystemPage = lazyPage(() => import("@/pages/DesignSystemPage"));
const NotFoundPage = lazyPage(() => import("@/pages/NotFoundPage"));

/** Pages built so far; everything else renders the placeholder until its phase. */
const PAGES: Partial<Record<PageKey, LazyExoticComponent<ComponentType>>> = {
  about: AboutPage,
  body: OrganizationalBodyPage,
  activities: ActivitiesPage,
  news: NewsPage,
  blog: BlogPage,
  notices: NoticesPage,
  photos: GalleryPage,
  videos: VideoGalleryPage,
  donate: DonationPage,
  contact: ContactPage,
  membership: MembershipPage,
  members: MembersPage,
};

function renderPage(key: PageKey, path: string) {
  const Page = PAGES[key];
  return Page ? <Page /> : <PlaceholderPage pageKey={key} path={path} />;
}

export function AppRoutes() {
  const location = useLocation();
  return (
    <ErrorBoundary resetKey={location.pathname}>
      {/* mode="wait": old page fades out, then the new one fades in. Scroll resets after the exit.
          No initial={false} here: it would switch off every scroll entrance on the first page a visitor opens. */}
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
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
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path="/membership/terms" element={<MembershipTermsPage />} />
              <Route path="/donations/result" element={<DonationResultPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/blogs" element={<AdminBlogListPage />} />
              <Route path="/admin/blogs/categories" element={<AdminBlogCategoriesPage />} />
              <Route path="/admin/blogs/:id" element={<AdminBlogEditPage />} />
              <Route path="/admin/news" element={<AdminNewsListPage />} />
              <Route path="/admin/news/:id" element={<AdminNewsEditPage />} />
              <Route path="/admin/notices" element={<AdminNoticesListPage />} />
              <Route path="/admin/notices/:id" element={<AdminNoticeEditPage />} />
              <Route path="/admin/memberships" element={<AdminMembershipsPage />} />
              <Route path="/admin/memberships/signatures" element={<AdminSignaturesPage />} />
              <Route path="/admin/memberships/:id" element={<AdminMembershipPage />} />
              <Route path="/admin/:section" element={<AdminSectionPage />} />
              <Route path="/admin/:section/:id" element={<AdminSectionPage />} />
              <Route path="/admin/:section/*" element={<AdminPlaceholderPage />} />
              <Route path="/design-system" element={<DesignSystemPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </ErrorBoundary>
  );
}
