import type { ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "./LanguageContext";
import { AppProvider } from "./AppContext";
import { ActivitiesProvider } from "./ActivitiesContext";
import { NewsProvider } from "./NewsContext";
import { GalleryProvider } from "./GalleryContext";
import { DonationProvider } from "./DonationContext";
import { OrganizationProvider } from "./OrganizationContext";
import { AuthProvider } from "./AuthContext";
import { ToastProvider } from "@/components/admin/Toast";

/**
 * Single composition point for global providers.
 * Data providers are lazy: each fetches only when a page first uses it.
 * MotionConfig reducedMotion="user" makes every Framer Motion animation respect the OS setting.
 * AuthContext is intentionally absent until authentication is introduced.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <HelmetProvider>
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
          <AppProvider>
            <ActivitiesProvider>
              <NewsProvider>
                <GalleryProvider>
                  <DonationProvider>
                    <OrganizationProvider>
                      <AuthProvider>
                        <ToastProvider>
                          <BrowserRouter>{children}</BrowserRouter>
                        </ToastProvider>
                      </AuthProvider>
                    </OrganizationProvider>
                  </DonationProvider>
                </GalleryProvider>
              </NewsProvider>
            </ActivitiesProvider>
          </AppProvider>
        </MotionConfig>
      </LanguageProvider>
    </HelmetProvider>
  );
}
