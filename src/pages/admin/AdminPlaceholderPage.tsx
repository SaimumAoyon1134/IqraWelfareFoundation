import { useParams } from "react-router-dom";
import { Construction } from "lucide-react";
import { Button } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { ADMIN_NAV } from "@/components/admin/adminNav";
import { RequireAuth } from "@/components/admin/RequireAuth";

/** Shown for admin screens that are planned but not built yet, so no link in the dashboard leads to a dead end. */
export default function AdminPlaceholderPage() {
  const { section = "" } = useParams();
  const item = ADMIN_NAV.find((i) => i.to === `/admin/${section}`);
  return (
    <>
      <Seo title="Administration" noIndex path={`/admin/${section}`} />
      <RequireAuth {...(item ? { permission: item.permission } : {})}>
        <AdminShell title={item?.label ?? "Page not found"}>
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-soft ring-1 ring-forest/10">
            <Construction aria-hidden className="mx-auto h-10 w-10 text-gold" />
            <h2 className="text-h3 mt-4 text-forest">{item ? `${item.label}: coming next` : "There is no such page"}</h2>
            <p className="mt-2 text-ink/75">
              {item
                ? "This screen is part of the next admin phase. The server side for it already exists; only the screen is missing."
                : "Check the address, or go back to the dashboard."}
            </p>
            <Button to="/admin" className="mt-6">Back to the dashboard</Button>
          </div>
        </AdminShell>
      </RequireAuth>
    </>
  );
}
