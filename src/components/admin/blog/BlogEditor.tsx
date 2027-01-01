import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, Star } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EditorFrame } from "@/components/admin/content/EditorFrame";
import { AdminField, describedBy, ImageUploadField } from "@/components/admin/content/fields";
import { useContentEditor } from "@/components/admin/content/useContentEditor";
import { toDhakaLocal } from "@/components/admin/content/schema";
import { useToast } from "@/components/admin/Toast";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import { blogAdminService } from "@/services/blogService";
import type { Language } from "@/types";
import type { AdminBlog, BlogCategory } from "@/types/blog";
import { cn } from "@/utils/cn";
import {
  BLOG_ALIASES, BLOG_FIELDS, BLOG_LIMITS, blogFromRecord, blogToPayload, emptyBlogForm, isComplete, isStarted, keyOf, LANGUAGE_NAME, LANGUAGES, publishMoment, publishProblems, validateBlog,
  type BlogForm,
} from "./blogForm";
import { BlogPreview } from "./BlogPreview";
import { BlogStatusPill, moment } from "./BlogStatus";
import { LanguageTabs } from "./LanguageTabs";
import { RichTextEditor } from "./RichTextEditor";
import { useLeaveGuard } from "./useLeaveGuard";

const COPY = {
  en: {
    title: "Article title", slug: "URL slug", slugNew: "Leave empty to create it from the title. Lowercase letters, numbers and hyphens.", slugOld: "Links to the earlier address keep working if you change it.",
    excerpt: "Short description", excerptHint: "One or two sentences, shown on cards and under the title.", content: "Full article",
    seo: "SEO settings (English)", seoTitle: "SEO title", seoTitleHint: "Empty: the article title is used.", seoDescription: "SEO description", seoDescriptionHint: "Empty: the short description is used.",
  },
  bn: {
    title: "প্রবন্ধের শিরোনাম", slug: "URL স্লাগ", slugNew: "খালি রাখলে শিরোনাম থেকে তৈরি হবে। ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন ব্যবহার করুন।", slugOld: "পরিবর্তন করলেও আগের লিংক কাজ করবে।",
    excerpt: "সংক্ষিপ্ত বিবরণ", excerptHint: "এক বা দুটি বাক্য। কার্ডে ও শিরোনামের নিচে দেখা যায়।", content: "সম্পূর্ণ প্রবন্ধ",
    seo: "এসইও সেটিংস (বাংলা)", seoTitle: "এসইও শিরোনাম", seoTitleHint: "খালি রাখলে প্রবন্ধের শিরোনাম ব্যবহৃত হবে।", seoDescription: "এসইও বিবরণ", seoDescriptionHint: "খালি রাখলে সংক্ষিপ্ত বিবরণ ব্যবহৃত হবে।",
  },
} as const;

const PANEL = "rounded-2xl bg-white shadow-soft ring-1 ring-forest/10";

/** A settings card. Opens by itself when something inside needs attention. */
function Settings({ title, children, alert = false, startOpen = true }: { title: string; children: ReactNode; alert?: boolean; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  useEffect(() => { if (alert) setOpen(true); }, [alert]);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className={cn(PANEL, "group")}>
      <summary className="flex min-h-12 list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 font-display text-lg font-semibold text-forest [&::-webkit-details-marker]:hidden">
        {title}<ChevronDown aria-hidden className="h-5 w-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-5 px-5 pb-6 pt-1">{children}</div>
    </details>
  );
}

function Counter({ value, max }: { value: string; max: number }) {
  const n = value.trim().length;
  return <p className={cn("mt-1 text-right text-sm tabular-nums", n > max ? "font-semibold text-red-700" : "text-ink/60")}>{n}/{max}</p>;
}

/** The article form. `record` is null when writing a new one. */
export function BlogEditor({ record, categories }: { record: AdminBlog | null; categories: BlogCategory[] }) {
  const { profile, can } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const initialForm = useMemo(() => (record ? blogFromRecord(record) : emptyBlogForm(profile?.name ?? "")), [record, profile?.name]);
  const ed = useContentEditor<BlogForm, AdminBlog>({
    resource: "blogs", adminPath: "/admin/blogs", singular: "article", initialForm, record,
    fromRecord: blogFromRecord, validate: validateBlog, toPayload: blogToPayload, knownFields: BLOG_FIELDS, aliases: BLOG_ALIASES,
    publishedText: (r) => (r.scheduled ? `Scheduled. It will appear on the website on ${moment(r.publishedAt)}.` : "Published. It is now live on the website."),
  });
  const { form, set, errors, record: saved } = ed;
  const live = saved?.status === "PUBLISHED" && !saved.scheduled;

  // ---- languages ----
  const [lang, setLang] = useState<Language>(() => (record && !isStarted(blogFromRecord(record), "en") ? "bn" : "en"));
  const inLanguage = (l: Language) => Object.keys(errors).some((k) => ["title", "excerpt", "content", "slugs", "seoTitle", "seoDescription"].some((n) => k === keyOf(n as "title", l)));
  const problems = { en: inLanguage("en"), bn: inLanguage("bn") };
  // A message must always be visible: open the language that has one.
  useEffect(() => { if (!problems[lang] && (problems.en || problems.bn)) setLang(problems.en ? "en" : "bn"); }, [errors]); // eslint-disable-line react-hooks/exhaustive-deps
  const complete = { en: isComplete(form, "en"), bn: isComplete(form, "bn") };
  const unfinished = LANGUAGES.filter((l) => !complete[l] && isStarted(form, l));

  // ---- publication date ----
  const [when, setWhen] = useState<"now" | "date">("now");
  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState<string>();
  const chosen = when === "date" ? publishMoment(date) : null;
  const future = chosen !== null && chosen.getTime() > Date.now();
  const openDate = () => { setWhen("date"); if (!date) setDate(saved?.publishedAt ? toDhakaLocal(saved.publishedAt) : ""); };

  const publish = async (at: "now" | "chosen") => {
    if (at === "chosen" && when === "date" && !chosen) { setDateError("Choose a date and time."); document.getElementById("blog-date")?.focus(); return; }
    setDateError(undefined);
    const missing = publishProblems(form);
    if (Object.keys(missing).length > 0) { ed.report(missing, "Not ready to publish yet. See the messages in the form."); return; }
    const done = await ed.publish(at === "chosen" && chosen ? { publishAt: chosen.toISOString() } : undefined);
    if (done) { setWhen("now"); setDate(""); }
  };

  const [featuring, setFeaturing] = useState(false);
  const toggleFeatured = async () => {
    if (!saved) return;
    setFeaturing(true);
    try {
      const next = await blogAdminService.setFeatured(saved.id, !saved.isFeatured);
      ed.setRecord(next);
      toast.success(next.isFeatured ? "This is now the featured article." : "This article is no longer featured.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "That did not work. Please try again.");
    } finally {
      setFeaturing(false);
    }
  };

  // ---- preview: "?preview=1" (the eye button in the list) opens it straight away ----
  const [preview, setPreview] = useState(() => params.has("preview"));
  const closePreview = () => { setPreview(false); if (params.has("preview")) setParams({}, { replace: true }); };
  const guard = useLeaveGuard(ed.dirty && ed.busy === null);

  const c = COPY[lang];
  const field = (name: "title" | "slugs" | "excerpt" | "seoTitle" | "seoDescription" | "author" | "tags" | "imageAlt", l: Language, hint: boolean) => {
    const key = keyOf(name, l);
    return {
      id: `blog-${key}`, value: form[key], lang: l, className: inputClass, "aria-invalid": !!errors[key], "aria-describedby": describedBy(`blog-${key}`, hint, !!errors[key]),
      onChange: (e: { target: { value: string } }) => set(key, e.target.value),
    };
  };
  const slug = saved?.slugs[lang];

  return (
    <EditorFrame
      wide heading={saved ? (saved.title.en ?? saved.title.bn ?? "Article") : "New article"} listPath="/admin/blogs" listLabel="all blogs" singular="article" perms={{ publish: "blogs:publish", delete: "blogs:delete" }}
      status={saved?.status ?? null} statusLabel={saved && <BlogStatusPill blog={saved} />} publishLabel={when === "date" ? (future ? "Schedule" : "Publish with this date") : undefined}
      updatedAt={saved?.updatedAt} publishedAt={live ? saved.publishedAt : undefined} publicUrl={live ? `/blog/${saved.slugs[saved.languages.includes(lang) ? lang : saved.languages[0]!]}` : null}
      busy={ed.busy} dirty={ed.dirty} general={ed.general} onSave={() => void ed.save()} onPublish={() => void publish("chosen")} onChange={(a) => void ed.change(a)} onDelete={() => void ed.remove()} onPreview={() => setPreview(true)}
    >
      <form onSubmit={(e) => { e.preventDefault(); void ed.save(); }} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className={cn(PANEL, "p-4 sm:p-7")}>
          <LanguageTabs id="blog" value={lang} onChange={setLang} complete={complete} problems={problems} />
          <div id="blog-panel" role="tabpanel" aria-labelledby={`blog-tab-${lang}`} className="mt-6 space-y-6">
            <div lang={lang} className="space-y-6">
              <AdminField id={`blog-${keyOf("title", lang)}`} label={c.title} required error={errors[keyOf("title", lang)]}>
                <input type="text" {...field("title", lang, false)} className={cn(inputClass, "font-display text-xl font-semibold")} />
                <Counter value={form[keyOf("title", lang)]} max={BLOG_LIMITS.title} />
              </AdminField>
              <AdminField id={`blog-${keyOf("slugs", lang)}`} label={c.slug} hint={slug ? c.slugOld : c.slugNew} error={errors[keyOf("slugs", lang)]}>
                <div className="flex items-center gap-2"><span aria-hidden className="text-ink/60">/blog/</span><input type="text" spellCheck={false} {...field("slugs", lang, true)} lang="en" maxLength={120} /></div>
              </AdminField>
              <AdminField id={`blog-${keyOf("excerpt", lang)}`} label={c.excerpt} required hint={c.excerptHint} error={errors[keyOf("excerpt", lang)]}>
                <textarea rows={3} {...field("excerpt", lang, true)} className={cn(inputClass, "resize-y")} />
                <Counter value={form[keyOf("excerpt", lang)]} max={BLOG_LIMITS.excerpt} />
              </AdminField>
              <p className="-mb-4 font-semibold text-forest">{c.content}<span aria-hidden className="ml-1 text-red-700">*</span></p>
            </div>
            {/* Both writing areas stay mounted: switching language never loses text, formatting or undo steps. */}
            {LANGUAGES.map((l) => (
              <div key={l} hidden={l !== lang} lang={l}>
                <RichTextEditor id={`blog-${keyOf("content", l)}`} label={COPY[l].content} language={l} value={form[keyOf("content", l)]} onChange={(html) => set(keyOf("content", l), html)} error={errors[keyOf("content", l)]} />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Settings title="Publishing">
            {saved?.scheduled && <p className="rounded-xl bg-gold-soft p-3 text-sm text-ink">Will appear on the website on <strong>{moment(saved.publishedAt)}</strong> (Bangladesh time).</p>}
            {live && <p className="text-sm text-ink/75">On the website since <strong>{moment(saved.publishedAt)}</strong>.</p>}
            {unfinished.length > 0 && LANGUAGES.some((l) => complete[l]) && (
              <p className="rounded-xl bg-gold-soft p-3 text-sm text-ink">The {unfinished.map((l) => LANGUAGE_NAME[l]).join(" and ")} version is incomplete. Visitors will not see it until it has a title, a description and the article.</p>
            )}
            {can("blogs:publish") ? (
              <>
                <fieldset>
                  <legend className="mb-2 font-semibold text-forest">Publication date</legend>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2"><input type="radio" name="blog-when" checked={when === "now"} onChange={() => { setWhen("now"); setDateError(undefined); }} className="accent-forest" />{saved?.status === "PUBLISHED" ? "Keep the current date" : "When I press publish"}</label>
                    <label className="flex items-center gap-2"><input type="radio" name="blog-when" checked={when === "date"} onChange={openDate} className="accent-forest" />On a date I choose</label>
                  </div>
                  {when === "date" && (
                    <div className="mt-3">
                      <label htmlFor="blog-date" className="sr-only">Date and time</label>
                      <input id="blog-date" type="datetime-local" value={date} onChange={(e) => { setDate(e.target.value); setDateError(undefined); }} className={inputClass} aria-invalid={!!dateError} aria-describedby="blog-date-hint" />
                      <p id="blog-date-hint" className="mt-1 text-sm text-ink/70">{chosen ? (future ? "Bangladesh time. It will appear by itself at this moment." : "Bangladesh time. An earlier date is shown as the publication date.") : "Bangladesh time. A later date schedules the article."}</p>
                      {dateError && <p role="alert" className="mt-1 text-sm font-medium text-red-700">{dateError}</p>}
                    </div>
                  )}
                </fieldset>
                {saved?.status === "PUBLISHED" && (when === "date" || saved.scheduled) && (
                  <div className="flex flex-wrap gap-2">
                    {when === "date" && <Button size="sm" disabled={ed.busy !== null} onClick={() => void publish("chosen")}>Save and change the date</Button>}
                    {saved.scheduled && <Button size="sm" variant="gold" disabled={ed.busy !== null} onClick={() => void publish("now")}>Publish now</Button>}
                  </div>
                )}
                <div className="border-t border-forest/10 pt-4">
                  <Button size="sm" variant={saved?.isFeatured ? "primary" : "outline"} disabled={!live || featuring} aria-pressed={saved?.isFeatured ?? false} onClick={() => void toggleFeatured()} leftIcon={<Star aria-hidden className={cn("h-4 w-4", saved?.isFeatured && "fill-gold text-gold")} />}>
                    {saved?.isFeatured ? "Remove from featured" : "Mark as featured"}
                  </Button>
                  <p className="mt-2 text-sm text-ink/70">{live ? "The featured article is shown large at the top of the blog. Choosing a new one replaces the current one." : "Available once the article is on the website."}</p>
                </div>
              </>
            ) : <p className="text-sm text-ink/75">Save your draft. A publisher will review it.</p>}
          </Settings>

          <Settings title="Featured image" alert={Boolean(errors.image || errors.imageAltEn || errors.imageAltBn)}>
            <ImageUploadField stacked id="blog-image" label="Picture" value={form.image} onChange={(v) => set("image", v)} error={errors.image} hint="JPEG, PNG or WebP, up to 5 MB. A wide picture of at least 1600 × 900 looks best." />
            {form.image?.width && form.image.height ? <p className="-mt-2 text-sm text-ink/70">{form.image.width} × {form.image.height} pixels{form.image.width < 1200 ? ". This is small and may look blurred on large screens." : ""}</p> : null}
            <AdminField id="blog-imageAltEn" label="Image alt text" hint="Describe the picture for people who cannot see it." error={errors.imageAltEn}><input type="text" {...field("imageAlt", "en", true)} /></AdminField>
            <AdminField id="blog-imageAltBn" label="ছবির বিকল্প টেক্সট" error={errors.imageAltBn}><input type="text" {...field("imageAlt", "bn", false)} /></AdminField>
          </Settings>

          <Settings title="Details" alert={Boolean(errors.category || errors.authorEn || errors.authorBn || errors.tagsEn || errors.tagsBn)}>
            <AdminField id="blog-category" label="Category" required hint={categories.length === 0 ? "Create a category first, under Blog management > Categories." : undefined} error={errors.category}>
              <select id="blog-category" value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass} aria-invalid={!!errors.category} aria-describedby={describedBy("blog-category", categories.length === 0, !!errors.category)}>
                <option value="">Choose a category</option>
                {categories.map((x) => <option key={x.id} value={x.id}>{x.name.en} / {x.name.bn}</option>)}
              </select>
            </AdminField>
            <AdminField id="blog-authorEn" label="Author (English)" error={errors.authorEn}><input type="text" {...field("author", "en", false)} /></AdminField>
            <AdminField id="blog-authorBn" label="লেখক (বাংলা)" error={errors.authorBn}><input type="text" {...field("author", "bn", false)} /></AdminField>
            <AdminField id="blog-tagsEn" label="Tags (English)" hint="Separate with commas, up to 10." error={errors.tagsEn}><input type="text" {...field("tags", "en", true)} /></AdminField>
            <AdminField id="blog-tagsBn" label="ট্যাগ (বাংলা)" error={errors.tagsBn}><input type="text" {...field("tags", "bn", false)} /></AdminField>
          </Settings>

          <Settings title={c.seo} startOpen={false} alert={Boolean(errors[keyOf("seoTitle", lang)] || errors[keyOf("seoDescription", lang)])}>
            <AdminField id={`blog-${keyOf("seoTitle", lang)}`} label={c.seoTitle} hint={c.seoTitleHint} error={errors[keyOf("seoTitle", lang)]}><input type="text" {...field("seoTitle", lang, true)} /><Counter value={form[keyOf("seoTitle", lang)]} max={BLOG_LIMITS.seoTitle} /></AdminField>
            <AdminField id={`blog-${keyOf("seoDescription", lang)}`} label={c.seoDescription} hint={c.seoDescriptionHint} error={errors[keyOf("seoDescription", lang)]}><textarea rows={4} {...field("seoDescription", lang, true)} className={cn(inputClass, "resize-y")} /><Counter value={form[keyOf("seoDescription", lang)]} max={BLOG_LIMITS.seoDescription} /></AdminField>
          </Settings>
        </div>
      </form>

      <BlogPreview form={form} category={categories.find((x) => x.id === form.category)} date={chosen?.toISOString() ?? saved?.publishedAt ?? new Date().toISOString()} open={preview} startWith={lang} onClose={closePreview} />
      <ConfirmDialog open={guard.asking} title="Leave without saving?" confirmLabel="Leave without saving" onCancel={guard.stay} onConfirm={guard.leave}>
        <p>You have changes that are not saved. If you leave now they will be lost.</p>
      </ConfirmDialog>
    </EditorFrame>
  );
}
