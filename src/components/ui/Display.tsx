import type { ReactNode } from 'react';
import { useAssetUrl } from '../../hooks/useAssetUrl';

export function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'accent' | 'accent2' }) {
  const tones = {
    default: 'border-line bg-elevated text-muted',
    accent: 'border-accent/20 bg-accent/5 text-accent',
    accent2: 'border-accent2/30 bg-accent2/10 text-accent2',
  };
  return (
    <span className={`wrap-any inline-flex max-w-full items-center rounded-md border px-2 py-0.5 font-mono text-[11px] leading-5 ${tones[tone]}`}>
      {children}
    </span>
  );
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';

/** Shows an image or an initials fallback avatar. */
export function Avatar({ src, name, alt, className = '', textClass = 'text-lg' }: { src: string; name: string; alt?: string; className?: string; textClass?: string }) {
  const { url } = useAssetUrl(src);
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-accent/25 via-elevated to-accent2/25 ${className}`}>
      {url ? (
        <img src={url} alt={alt ?? name} className="h-full w-full object-cover" />
      ) : (
        <span className={`font-heading font-bold text-fg/90 ${textClass}`} role="img" aria-label={alt ?? name}>
          {initials(name)}
        </span>
      )}
    </div>
  );
}

export function SectionHeading({ index, eyebrow, title, intro, id }: { index: string; eyebrow: string; title: string; intro?: string; id?: string }) {
  return (
    <div className="mb-10 max-w-3xl min-w-0 sm:mb-14">
      <p className="eyebrow mb-3 flex items-center gap-3">
        <span className="text-muted">{index}</span>
        <span className="h-px w-8 bg-sand" aria-hidden />
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl font-bold text-fg sm:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
    </div>
  );
}
