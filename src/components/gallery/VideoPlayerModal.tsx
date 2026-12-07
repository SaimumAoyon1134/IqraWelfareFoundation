import { Modal } from "@/components/common";
import type { GalleryVideo } from "@/types/content";
import { useLanguage } from "@/hooks/useLanguage";

/** Modal player. The iframe exists only while open, so closing the modal stops playback. */
export function VideoPlayerModal({ video, onClose }: { video: GalleryVideo | null; onClose: () => void }) {
  const { language } = useLanguage();
  const title = video?.title[language] ?? "";
  return (
    <Modal open={video !== null} onClose={onClose} title={title} size="xl" hideTitle>
      {video && (
        <div className="aspect-video w-full bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
    </Modal>
  );
}
