import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PageLoader } from "@/components/common";
import { useAuth } from "@/hooks/useAuth";

/**
 * Guards an admin page. This only decides what to SHOW: the server checks sign-in and permission on every request,
 * so hiding a screen here is a convenience, never the protection.
 */
export function RequireAuth({ permission, children }: { permission?: string; children: ReactNode }) {
  const { status, can, init } = useAuth();
  const location = useLocation();
  useEffect(() => { init(); }, [init]);

  if (status === "idle" || status === "loading") return <PageLoader />;
  if (status === "signedOut") return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (permission && !can(permission)) {
    return <p role="alert" className="mx-auto max-w-xl p-10 text-center text-lg text-forest">Your role does not include access to this page.</p>;
  }
  return <>{children}</>;
}
