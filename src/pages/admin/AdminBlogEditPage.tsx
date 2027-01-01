import { useParams } from "react-router-dom";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { BlogEditor } from "@/components/admin/blog/BlogEditor";
import { useLoadedRecord } from "@/components/admin/content/useLoadedRecord";
import { PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { useAsync } from "@/hooks/useAsync";
import { blogAdminService } from "@/services/blogService";
import type { AdminBlog } from "@/types/blog";

function Body({ id }: { id: string }) {
  const article = useLoadedRecord<AdminBlog>("blogs", id);
  const categories = useAsync(() => blogAdminService.categories(), []);
  if (article.error) return <PanelError message={article.error} onRetry={article.retry} />;
  if (categories.error) return <PanelError message={categories.error} onRetry={categories.retry} />;
  // The form appears only with the article in it, so an empty form can never be saved over existing text.
  if (article.loading || !categories.data) return <PanelSkeleton rows={8} />;
  return <BlogEditor key={id} record={article.data} categories={categories.data} />;
}

/** `/admin/blogs/new` writes a new article; `/admin/blogs/:id` edits an existing one. */
export default function AdminBlogEditPage() {
  const { id = "" } = useParams();
  const isNew = id === "new";
  return (
    <>
      <Seo title={isNew ? "New article" : "Edit article"} noIndex path={`/admin/blogs/${id}`} />
      <RequireAuth permission={isNew ? "blogs:create" : "blogs:update"}>
        <AdminShell title={isNew ? "New article" : "Edit article"}><Body id={id} /></AdminShell>
      </RequireAuth>
    </>
  );
}
