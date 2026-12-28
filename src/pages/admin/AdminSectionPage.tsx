import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { ContentListPage, type ListConfig } from "@/components/admin/content/ContentListPage";
import { thumbUrl } from "@/components/admin/content/forms";
import GalleryUploadPage from "@/components/admin/content/GalleryUploadPage";
import { ACTIVITY_DEF, EVENT_DEF, GALLERY_DEF, HISTORY_DEF, MEMBER_DEF, PROJECT_DEF, VIDEO_DEF, publicationOf, type ResourceDef } from "@/components/admin/content/resourceDefs";
import { SchemaEditor } from "@/components/admin/content/SchemaEditor";
import { optionsOf } from "@/components/admin/content/schema";
import { useLoadedRecord } from "@/components/admin/content/useLoadedRecord";
import VideoCreatePage from "@/components/admin/content/VideoCreatePage";
import { labelOf } from "@/components/admin/content/schema";
import {
  ACTIVITY_CATEGORIES, DESIGNATIONS, EVENT_CATEGORIES, GALLERY_CATEGORIES, PROJECT_CATEGORIES, VIDEO_CATEGORIES, type AdminRecord,
} from "@/types/admin";
import { formatCurrency } from "@/utils/format";
import { shortDate } from "@/utils/time";
import { youtubeThumbnail } from "@/utils/youtube";
import AdminPlaceholderPage from "./AdminPlaceholderPage";

interface Section { def: ResourceDef; list: ListConfig<AdminRecord>; info?: (r: AdminRecord) => ReactNode }

const text = (r: AdminRecord, key: string): string => ((r[key] as { en?: string } | undefined)?.en ?? "");
const imageUrl = (r: AdminRecord, key: string): string | undefined => (r[key] as { url?: string } | null | undefined)?.url;
const dateText = (v: unknown): string => (typeof v === "string" ? shortDate(v) : "");
const join = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" · ");
const Pill = ({ children }: { children: ReactNode }) => <span className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-xs font-semibold text-ink">{children}</span>;

const base = (def: ResourceDef, title: string, categories: readonly string[]): Pick<ListConfig<AdminRecord>, "resource" | "adminPath" | "title" | "singular" | "perms" | "categories" | "titleOf" | "publication"> => ({
  resource: def.resource, adminPath: def.adminPath, title, singular: def.singular, perms: def.perms, categories: optionsOf(categories),
  titleOf: (r) => def.heading(r), publication: (r) => publicationOf(def, r),
});

const InfoBox = ({ children }: { children: ReactNode }) => <div className="mb-6 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-6">{children}</div>;

const SECTIONS: Record<string, Section> = {
  activities: {
    def: ACTIVITY_DEF,
    list: {
      ...base(ACTIVITY_DEF, "Activities", ACTIVITY_CATEGORIES),
      thumbnail: (r) => thumbUrl(imageUrl(r, "coverImage")),
      describe: (r) => ({ meta: join([labelOf(String(r.category)), dateText(r.activityDate), typeof r.beneficiaries === "number" && `${r.beneficiaries} people`]), flag: r.featuredOnHome ? <Pill>Home page</Pill> : undefined }),
      publicPath: (r) => `/activities/${String(r.slug)}`,
      emptyText: "No activities yet. Press “New activity” to add the first one.",
    },
  },
  events: {
    def: EVENT_DEF,
    list: {
      ...base(EVENT_DEF, "Events", EVENT_CATEGORIES),
      thumbnail: (r) => thumbUrl(imageUrl(r, "coverImage")),
      describe: (r) => {
        const over = new Date(String(r.endDate ?? r.startDate)).getTime() < Date.now();
        return { meta: join([labelOf(String(r.category)), dateText(r.startDate), text(r, "location")]), flag: <Pill>{over ? "Past" : "Upcoming"}</Pill> };
      },
      publicPath: (r) => `/news/${String(r.slug)}`,
      emptyText: "No events yet. Press “New event” to add the first one.",
    },
  },
  projects: {
    def: PROJECT_DEF,
    list: {
      ...base(PROJECT_DEF, "Projects", PROJECT_CATEGORIES), statusParam: "publishStatus",
      thumbnail: (r) => thumbUrl(imageUrl(r, "coverImage")),
      describe: (r) => ({ meta: join([labelOf(String(r.status)), `${Number(r.progress ?? 0)}% done`, `raised ${formatCurrency(Number(r.collectedAmount ?? 0), "en")} of ${formatCurrency(Number(r.targetAmount ?? 0), "en")}`]) }),
      emptyText: "No projects yet. Press “New project” to add the first one.",
    },
    info: (r) => {
      const raised = Number(r.collectedAmount ?? 0); const goal = Number(r.targetAmount ?? 0);
      const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
      return (
        <InfoBox>
          <h3 className="font-display text-lg font-semibold text-forest">Funding</h3>
          <p className="mt-1 text-ink/80">{formatCurrency(raised, "en")} raised of {formatCurrency(goal, "en")} ({pct}%)</p>
          <div role="progressbar" aria-label="Funding" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mt-3 h-3 overflow-hidden rounded-full bg-mist"><div className="h-full bg-emerald" style={{ width: `${pct}%` }} /></div>
          <p className="mt-2 text-sm text-ink/70">The amount raised is added up automatically from confirmed donations. It cannot be edited by hand.</p>
        </InfoBox>
      );
    },
  },
  members: {
    def: MEMBER_DEF,
    list: {
      ...base(MEMBER_DEF, "Team members", DESIGNATIONS), categoryParam: "designation",
      thumbnail: (r) => thumbUrl(imageUrl(r, "profileImage")),
      describe: (r) => ({ meta: join([labelOf(String(r.designation)), `order ${Number(r.displayOrder ?? 0)}`]) }),
      publicPath: () => "/organizational-body",
      emptyText: "No team members yet. Press “New team member” to add the first one.",
    },
  },
  history: {
    def: HISTORY_DEF,
    list: {
      ...base(HISTORY_DEF, "History", []),
      describe: (r) => ({ meta: join([typeof r.year === "string" && r.year ? r.year : "No year", `order ${Number(r.displayOrder ?? 0)}`]) }),
      publicPath: () => "/about",
      emptyText: "No history milestones yet. Press “New milestone” to add the first one.",
    },
  },
  gallery: {
    def: GALLERY_DEF,
    list: {
      ...base(GALLERY_DEF, "Photo gallery", GALLERY_CATEGORIES), newLabel: "Upload photos",
      thumbnail: (r) => thumbUrl(imageUrl(r, "image")),
      describe: (r) => ({ meta: labelOf(String(r.category)) }),
      publicPath: () => "/gallery",
      emptyText: "No photos yet. Press “Upload photos” to add some.",
    },
    info: (r) => {
      const url = imageUrl(r, "image");
      return url ? <InfoBox><img src={url} alt={text(r, "title")} className="max-h-96 w-auto max-w-full rounded-xl object-contain" /><p className="mt-2 text-sm text-ink/70">The picture itself cannot be replaced. To change it, delete this photo and upload a new one.</p></InfoBox> : null;
    },
  },
  videos: {
    def: VIDEO_DEF,
    list: {
      ...base(VIDEO_DEF, "Videos", VIDEO_CATEGORIES), newLabel: "Add a video",
      thumbnail: (r) => (typeof r.thumbnail === "string" ? r.thumbnail : null),
      describe: (r) => ({ meta: join([r.videoType === "YOUTUBE" ? "YouTube" : "Uploaded file", labelOf(String(r.category))]) }),
      publicPath: () => "/gallery/videos",
      emptyText: "No videos yet. Press “Add a video” to add one.",
    },
    info: (r) => {
      const yt = typeof r.youtubeId === "string" ? r.youtubeId : null;
      const file = typeof r.videoUrl === "string" && r.videoType !== "YOUTUBE" ? r.videoUrl : null;
      return (
        <InfoBox>
          {file ? <video controls preload="metadata" src={file} poster={typeof r.thumbnail === "string" ? r.thumbnail : undefined} className="max-h-96 w-full rounded-xl bg-black" /> : yt ? <a href={`https://www.youtube.com/watch?v=${yt}`} target="_blank" rel="noopener noreferrer" className="inline-block"><img src={youtubeThumbnail(yt)} alt="Video thumbnail" className="max-h-60 rounded-xl" /><span className="mt-2 block text-sm font-semibold text-forest underline underline-offset-4">Watch on YouTube</span></a> : null}
          <p className="mt-2 text-sm text-ink/70">The video itself cannot be replaced. To change it, delete this video and add a new one.</p>
        </InfoBox>
      );
    },
  },
};

function EditScreen({ section, id }: { section: Section; id: string }) {
  const { def } = section;
  const state = useLoadedRecord<AdminRecord>(def.resource, id);
  const isNew = id === "new";
  return (
    <>
      <Seo title={def.newHeading} noIndex path={`${def.adminPath}/${id}`} />
      <RequireAuth permission={isNew ? def.perms.create : def.perms.read}>
        <AdminShell title={isNew ? def.newHeading : `Edit ${def.singular}`}>
          {state.loading ? <PanelSkeleton rows={6} /> : state.error ? <PanelError message={state.error} onRetry={state.retry} /> : (
            <SchemaEditor key={state.data?.id ?? "new"} def={def} record={state.data} {...(section.info ? { info: section.info } : {})} />
          )}
        </AdminShell>
      </RequireAuth>
    </>
  );
}

/** One page for every "other content" section: the address decides whether it shows the list, the editor or a special form. */
export default function AdminSectionPage() {
  const { section: key = "", id } = useParams();
  const section = SECTIONS[key];
  if (!section) return <AdminPlaceholderPage />;
  if (!id) return (<><Seo title={section.list.title} noIndex path={section.def.adminPath} /><ContentListPage config={section.list} /></>);
  if (id === "new" && key === "gallery") return <GalleryUploadPage />;
  if (id === "new" && key === "videos") return <VideoCreatePage />;
  return <EditScreen section={section} id={id} />;
}
