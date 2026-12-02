import { Quote, ShieldAlert } from 'lucide-react';
import { usePortfolio } from '../../hooks/usePortfolio';
import { useVisibleItems } from '../../hooks/useVisibleItems';
import { Avatar, Tag } from '../../components/ui/Display';

/**
 * Testimonials sub-block of the About section.
 * Renders nothing publicly until at least one testimonial is visible, so hidden
 * placeholder cards never look like invented endorsements.
 */
export function TestimonialsBlock() {
  const { data } = usePortfolio();
  const items = useVisibleItems(data.testimonials);
  if (!items.length) return null;

  return (
    <div className="mt-16 min-w-0 sm:mt-20" aria-labelledby="testimonials-title" data-testid="testimonials-block">
      <div className="mb-8 max-w-3xl">
        <div className="mb-2 flex items-center gap-3">
          <Quote className="h-5 w-5 text-accent2" aria-hidden />
          <h3 id="testimonials-title" className="text-xl font-bold text-fg sm:text-2xl">
            Testimonials &amp; Endorsements
          </h3>
        </div>
        {data.copy.testimonialsIntro && <p className="text-sm text-muted sm:text-base">{data.copy.testimonialsIntro}</p>}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((t) => (
          <figure
            key={t.id}
            className={`relative flex min-w-0 flex-col rounded-2xl p-6 sm:p-7 ${
              t.placeholder ? 'border-2 border-dashed border-line bg-card/50' : 'card'
            }`}
            data-testid="testimonial"
            data-placeholder={t.placeholder || undefined}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Quote className={`h-7 w-7 ${t.placeholder ? 'text-muted/50' : 'text-accent'}`} aria-hidden />
              <div className="flex flex-wrap gap-1.5">
                {t.placeholder && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-warn/40 bg-warn/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-warn">
                    <ShieldAlert className="h-3 w-3" aria-hidden /> Placeholder — not a real testimonial
                  </span>
                )}
              </div>
            </div>
            <blockquote className={`mt-4 flex-1 text-sm leading-relaxed sm:text-base ${t.placeholder ? 'italic text-muted' : 'text-fg/90'}`}>
              <p className="wrap-any">{t.placeholder ? t.quote : `“${t.quote}”`}</p>
            </blockquote>
            <figcaption className="mt-6 flex min-w-0 items-center gap-3 border-t border-line pt-5">
              <Avatar src={t.photo} name={t.name} className="h-11 w-11 rounded-full border border-line" textClass="text-sm" />
              <div className="min-w-0 flex-1">
                <p className="wrap-any font-heading text-sm font-semibold text-fg">{t.name}</p>
                <p className="wrap-any text-xs text-muted">
                  {[t.role, t.organization].filter(Boolean).join(' · ')}
                </p>
              </div>
            </figcaption>
            {t.relationship && (
              <div className="mt-3">
                <Tag tone="accent2">{t.relationship}</Tag>
              </div>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}
