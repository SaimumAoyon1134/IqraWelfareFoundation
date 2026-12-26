import { memo } from "react";
import { Play } from "lucide-react";
import { Badge, Card, LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import type { GalleryVideo } from "@/types/content";

export const VideoCard = memo(function VideoCard({ video, onPlay }: { video: GalleryVideo; onPlay: () => void }) {
  const { t, language } = useLanguage();
  const title = video.title[language];
  return (
    <Card interactive className="flex h-full w-full flex-col">
      <button type="button" onClick={onPlay} aria-label={`${t.galleryPage.play}: ${title}`} className="group relative block">
        <LazyImage src={video.thumbnail ?? (video.youtubeId ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg` : null)} alt={title} aspect="aspect-video" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" imgClassName="group-hover:scale-105" />
        <span aria-hidden className="absolute inset-0 grid place-items-center bg-forest-dark/25 transition-colors group-hover:bg-forest-dark/45">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gold text-ink shadow-lift transition-transform group-hover:scale-110 motion-reduce:transition-none">
            <Play className="ml-1 h-7 w-7" fill="currentColor" />
          </span>
        </span>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Badge className="self-start">{t.galleryPage.videoCategories[video.category]}</Badge>
        <h3 className="text-h3 text-forest">{title}</h3>
        {video.description && <p className="text-ink/75">{video.description[language]}</p>}
      </div>
    </Card>
  );
});
