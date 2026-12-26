import { memo } from "react";
import { CalendarClock, Download, Pin } from "lucide-react";
import { Badge, Card } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { formatDate } from "@/utils/format";
import type { Notice, NoticeType } from "@/types/content";

const TONE: Record<NoticeType, "green" | "gold" | "dark"> = {
  important: "dark", campaign: "gold", official: "green", event: "green", recruitment: "green", volunteer: "green",
};

export const NoticeCard = memo(function NoticeCard({ notice }: { notice: Notice }) {
  const { t, language } = useLanguage();
  const n = t.noticesPage;
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={TONE[notice.type]}>{n.types[notice.type]}</Badge>
        {notice.pinned && <Badge tone="gold"><Pin aria-hidden className="mr-1 h-3.5 w-3.5" />{n.important}</Badge>}
        {notice.isSample && <Badge tone="gold">{n.sample}</Badge>}
      </div>
      <h3 className="text-h3 mt-4 text-forest">{notice.title[language]}</h3>
      <p className="mt-2 flex-1 text-ink/75">{notice.summary[language]}</p>
      <dl className="mt-5 space-y-1 text-sm text-ink/70">
        <div className="flex gap-2"><dt>{n.published}:</dt><dd><time dateTime={notice.date}>{formatDate(notice.date, language)}</time></dd></div>
        {notice.deadline && (
          <div className="flex items-center gap-2 font-semibold text-forest">
            <CalendarClock aria-hidden className="h-4 w-4" />
            <dt>{n.deadline}:</dt><dd><time dateTime={notice.deadline}>{formatDate(notice.deadline, language)}</time></dd>
          </div>
        )}
      </dl>
      {notice.attachment && (
        <a
          href={notice.attachment.url}
          download
          className="mt-5 inline-flex min-h-10 items-center gap-2 self-start rounded-full border-2 border-forest px-4 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
        >
          <Download aria-hidden className="h-4 w-4" />
          {n.download}
        </a>
      )}
    </Card>
  );
});
