import { useEffect, useState } from 'react';
import { Brain, ChevronLeft, ChevronRight, FlaskConical, Layers, Microscope } from 'lucide-react';
import type { ProjectCategory } from '../../types/portfolio';
import { useAssetUrl } from '../../hooks/useAssetUrl';

const ICONS = { qa: FlaskConical, fullstack: Layers, ai: Brain, research: Microscope };

function SlideImage({ src, alt }: { src: string; alt: string }) {
  const { url } = useAssetUrl(src);
  if (!url) return null;
  return <img src={url} alt={alt} loading="lazy" className="h-full w-full rounded-md object-contain" />;
}

/**
 * Project thumbnail / multi-image slideshow; falls back to a styled,
 * category-themed strip when no screenshots are attached yet.
 */
export function ProjectThumb({
  src,
  images,
  title,
  category,
  className = '',
  onOpen,
}: {
  src?: string;
  images?: string[];
  title: string;
  category: ProjectCategory;
  className?: string;
  onOpen?: () => void;
}) {
  const list = images?.length ? images : src ? [src] : [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = list.length;

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const Icon = ICONS[category] ?? Layers;
  if (count === 0) {
    // No image yet: a slim themed header strip instead of a large empty box.
    return (
      <div className={`grid-bg relative flex h-16 w-full items-center px-5 ${className}`} aria-hidden>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-card text-accent">
          <Icon className="h-4 w-4" />
        </span>
      </div>
    );
  }

  const activeIndex = index % count;
  const activeSrc = list[activeIndex];

  return (
    <div
      className={`relative flex w-full flex-col overflow-hidden bg-[#0B1526] ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-white/10 px-3" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-[#F87171]" />
        <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
        <span className="h-2 w-2 rounded-full bg-[#34D399]" />
      </div>
      {/* Fixed 16:9 frame: the image is absolute so tall images cannot stretch the card. */}
      <div className="relative my-auto aspect-video w-full">
        <div className="absolute inset-3">
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className="block h-full w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label={`Preview ${title} screenshots`}
            >
              <SlideImage src={activeSrc} alt={`${title} screenshot ${activeIndex + 1} of ${count}`} />
            </button>
          ) : (
            <SlideImage src={activeSrc} alt={`${title} screenshot ${activeIndex + 1} of ${count}`} />
          )}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => (i - 1 + count) % count);
            }}
            aria-label={`Previous screenshot for ${title}`}
            className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/75 focus:opacity-100 group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((i) => (i + 1) % count);
            }}
            aria-label={`Next screenshot for ${title}`}
            className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/75 focus:opacity-100 group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="flex shrink-0 justify-center gap-1.5 pb-3">
            {list.map((item, i) => (
              <button
                key={`${item}-${i}`}
                type="button"
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === activeIndex ? 'true' : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(i);
                }}
                className={`h-1.5 rounded-full bg-white shadow transition-all duration-300 ${
                  i === activeIndex ? 'w-5 opacity-100' : 'w-1.5 opacity-60 hover:opacity-90'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function Screenshot({ src, alt }: { src: string; alt: string }) {
  const { url } = useAssetUrl(src);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-line bg-[#0B1526] p-2 transition-colors hover:border-accent/50">
      <img src={url} alt={alt} loading="lazy" className="aspect-video w-full object-contain" />
    </a>
  );
}
