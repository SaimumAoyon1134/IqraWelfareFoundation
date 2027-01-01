import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { Button, inputClass, Modal } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { AdminField, describedBy } from "@/components/admin/content/fields";
import { checkText, mapServerErrors, SLUG, type FormErrors } from "@/components/admin/content/forms";
import { Panel, PanelEmpty, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import { blogAdminService } from "@/services/blogService";
import type { BlogCategory } from "@/types/blog";

/** Offered once, while there are no categories. After that they are ordinary records that can be renamed or deleted. */
const SUGGESTED: [string, string][] = [
  ["Foundation News", "ফাউন্ডেশনের সংবাদ"], ["Humanitarian Stories", "মানবিকতার গল্প"], ["Education", "শিক্ষা"], ["Charity & Donation", "দান ও মানবকল্যাণ"],
  ["Community Development", "সমাজ উন্নয়ন"], ["Islamic Inspiration", "ইসলামিক অনুপ্রেরণা"], ["Campaign Updates", "ক্যাম্পেইন আপডেট"],
];
const problem = (err: unknown) => (err instanceof ApiError ? err.message : "That did not work. Please try again.");

function CategoryForm({ category, onDone, onCancel }: { category: BlogCategory | null; onDone: () => void; onCancel: () => void }) {
  const toast = useToast();
  const [form, setForm] = useState({ nameEn: category?.name.en ?? "", nameBn: category?.name.bn ?? "", slug: category?.slug ?? "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FormErrors = {};
    checkText(found, "nameEn", form.nameEn, "The English name", 2, 60, true);
    checkText(found, "nameBn", form.nameBn, "The Bangla name", 2, 60, true);
    const slug = form.slug.trim().toLowerCase();
    if (slug && (slug.length < 3 || !SLUG.test(slug))) found.slug = "Use lowercase letters, numbers and single hyphens (at least 3 characters).";
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    const body = { name: { en: form.nameEn.trim(), bn: form.nameBn.trim() }, ...(slug ? { slug } : {}) };
    try {
      if (category) await blogAdminService.updateCategory(category.id, body); else await blogAdminService.createCategory(body);
      toast.success(category ? "Category saved." : "Category created.");
      onDone();
    } catch (err) {
      if (err instanceof ApiError) setErrors(mapServerErrors(err.errors, ["nameEn", "nameBn", "slug"]).fields);
      toast.error(problem(err));
      setBusy(false);
    }
  };
  const input = (name: keyof typeof form, lang: string, hint = false) => ({
    id: `category-${name}`, type: "text", lang, value: form[name], maxLength: name === "slug" ? 120 : 60, className: inputClass, "aria-invalid": !!errors[name], "aria-describedby": describedBy(`category-${name}`, hint, !!errors[name]),
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="space-y-5">
      <AdminField id="category-nameEn" label="English name" required error={errors.nameEn}><input {...input("nameEn", "en")} /></AdminField>
      <AdminField id="category-nameBn" label="Bangla name (বাংলা নাম)" required error={errors.nameBn}><input {...input("nameBn", "bn")} /></AdminField>
      <AdminField id="category-slug" label="Slug" hint={category ? "Used in filter links. Changing it breaks links that use the old one." : "Leave empty to create it from the English name."} error={errors.slug}><input {...input("slug", "en", true)} /></AdminField>
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>{busy ? "Saving" : category ? "Save category" : "Create category"}</Button>
      </div>
    </form>
  );
}

function Screen() {
  const { can } = useAuth();
  const toast = useToast();
  const may = can("blogs:publish");
  const [refresh, setRefresh] = useState(0);
  const list = useAsync(() => blogAdminService.categories(), [refresh]);
  const again = () => setRefresh((n) => n + 1);
  const [editing, setEditing] = useState<BlogCategory | "new" | null>(null);
  const [deleting, setDeleting] = useState<BlogCategory | null>(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await blogAdminService.deleteCategory(deleting.id); toast.success("Category deleted."); } catch (err) { toast.error(problem(err)); }
    setBusy(false);
    setDeleting(null);
    again();
  };
  const addSuggested = async () => {
    setBusy(true);
    try {
      for (const [en, bn] of SUGGESTED) await blogAdminService.createCategory({ name: { en, bn } }); // one by one: they keep this order
      toast.success("The suggested categories were added. Rename or delete any of them.");
    } catch (err) { toast.error(problem(err)); }
    setBusy(false);
    again();
  };

  return (
    <AdminShell title="Blog categories" actions={may ? <Button size="sm" onClick={() => setEditing("new")} leftIcon={<Plus aria-hidden className="h-4 w-4" />}>New <span className="hidden sm:inline">category</span></Button> : undefined}>
      <Panel id="categories-title" title={list.data ? `${list.data.length} ${list.data.length === 1 ? "category" : "categories"}` : "Categories"} className="mx-auto max-w-4xl">
        {list.loading && !list.data ? <PanelSkeleton rows={5} /> : list.error ? <PanelError message={list.error} onRetry={list.retry} /> : !list.data || list.data.length === 0 ? (
          <div className="space-y-4">
            <PanelEmpty icon={Tags}>There are no categories yet. Every published article needs one.</PanelEmpty>
            {may && <div className="flex flex-wrap justify-center gap-3"><Button onClick={() => void addSuggested()} disabled={busy}>{busy ? "Adding" : `Add ${SUGGESTED.length} suggested categories`}</Button><Button variant="outline" onClick={() => setEditing("new")} disabled={busy}>Create my own</Button></div>}
          </div>
        ) : (
          <ul className="divide-y divide-forest/10">
            {list.data.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold text-forest">{c.name.en} <span aria-hidden className="text-ink/40">/</span> <span lang="bn">{c.name.bn}</span></p>
                  <p className="break-all text-sm text-ink/70">{c.slug}</p>
                </div>
                <Link to={`/admin/blogs?category=${c.id}`} className="text-sm font-semibold text-forest underline underline-offset-4">{c.articles} {c.articles === 1 ? "article" : "articles"}</Link>
                {may && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" aria-label={`Edit ${c.name.en}`} onClick={() => setEditing(c)} leftIcon={<Pencil aria-hidden className="h-4 w-4" />}>Edit</Button>
                    <Button size="sm" variant="outline-danger" aria-label={`Delete ${c.name.en}`} disabled={c.articles > 0} title={c.articles > 0 ? "Move its articles to another category first" : undefined} onClick={() => setDeleting(c)} leftIcon={<Trash2 aria-hidden className="h-4 w-4" />}>Delete</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {list.data?.some((c) => c.articles > 0) && <p className="mt-4 text-sm text-ink/70">A category that is in use cannot be deleted. Move its articles to another category first.</p>}
      </Panel>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "New category" : "Edit category"}>
        {editing && <CategoryForm category={editing === "new" ? null : editing} onCancel={() => setEditing(null)} onDone={() => { setEditing(null); again(); }} />}
      </Modal>
      <ConfirmDialog open={deleting !== null} title="Delete this category?" confirmLabel="Delete category" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void remove()}>
        <p>&ldquo;{deleting?.name.en}&rdquo; will be removed from the filters in both languages.</p>
      </ConfirmDialog>
    </AdminShell>
  );
}

export default function AdminBlogCategoriesPage() {
  return (<><Seo title="Blog categories" noIndex path="/admin/blogs/categories" /><RequireAuth permission="blogs:read"><Screen /></RequireAuth></>);
}
