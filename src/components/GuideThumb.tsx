import type { GuideSlug } from "@/lib/guides";
import { guidePhotos } from "@/lib/guide-photos";
import type { Region } from "@/lib/regions";

/** A guide's thumbnail: real box photos from today's stores on a plate (lib/guide-photos.ts), never a drawn cover. */
export function GuideThumb({ slug, region, title, className = "", lazy = true }: { slug: GuideSlug; region: Region; title: string; className?: string; lazy?: boolean }) {
  const photos = guidePhotos(slug, region);
  if (!photos.length) return null;
  return (
    <div className={`flex aspect-[1200/630] w-full items-center justify-center gap-2 overflow-hidden bg-white p-3 ${className}`}>
      {photos.map((ph, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={ph.src} src={ph.src} alt={i === 0 ? `${title}: ${ph.alt}` : ph.alt} loading={lazy ? "lazy" : undefined} decoding="async" className="h-full min-w-0 flex-1 object-contain" />
      ))}
    </div>
  );
}
