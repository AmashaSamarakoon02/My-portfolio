import { ArrowUpRight, Award, BookOpenCheck, GraduationCap, Rocket } from 'lucide-react';
import { ACHIEVEMENT_STATUS_LABELS, type Achievement } from '../../types/portfolio';
import { usePortfolio } from '../../hooks/usePortfolio';
import { useVisibleItems } from '../../hooks/useVisibleItems';
import { safeUrl } from '../../utils/url';

const STATUS_TONE: Record<Achievement['status'], string> = {
  published: 'border-accent/40 bg-accent/10 text-accent',
  completed: 'border-accent/40 bg-accent/10 text-accent',
  presented: 'border-accent2/40 bg-accent2/10 text-accent2',
  submitted: 'border-accent2/40 bg-accent2/10 text-accent2',
  ongoing: 'border-warn/40 bg-warn/10 text-warn',
  'in-progress': 'border-warn/40 bg-warn/10 text-warn',
};

function achievementIcon(a: Achievement) {
  const t = a.title.toLowerCase();
  if (t.includes('b.sc') || t.includes('degree')) return GraduationCap;
  if (t.includes('ieee') || t.includes('publication') || t.includes('writing')) return BookOpenCheck;
  if (t.includes('ci/cd') || t.includes('pipeline')) return Rocket;
  return Award;
}

export function Achievements() {
  const { data } = usePortfolio();
  const items = useVisibleItems(data.achievements);
  if (!items.length) return null;
  return (
    <div className="min-w-0" aria-labelledby="achievements-title">
      <div className="mb-8 flex items-center gap-3">
        <Award className="h-5 w-5 text-accent2" aria-hidden />
        <h3 id="achievements-title" className="text-xl font-bold text-fg sm:text-2xl">
          Education &amp; Achievements
        </h3>
      </div>
      <ol className="relative space-y-6 border-l border-line pl-6 sm:pl-8">
        {items.map((a) => {
          const Icon = achievementIcon(a);
          const link = safeUrl(a.link);
          return (
            <li key={a.id} className="relative min-w-0" data-testid="achievement">
              <span className="absolute -left-[37px] top-5 flex h-6 w-6 items-center justify-center rounded-full border border-accent/40 bg-card text-accent sm:-left-[45px]">
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>
              <article className="card min-w-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${STATUS_TONE[a.status]}`} data-testid="achievement-status">
                    {ACHIEVEMENT_STATUS_LABELS[a.status]}
                  </span>
                  {a.period && <span className="font-mono text-xs text-muted">{a.period}</span>}
                </div>
                <h4 className="wrap-any mt-2 text-lg font-semibold text-fg">{a.title}</h4>
                {a.organization && <p className="wrap-any mt-1 text-sm text-accent2">{a.organization}</p>}
                {a.description && <p className="mt-3 text-sm leading-relaxed text-muted">{a.description}</p>}
                {a.highlights.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {a.highlights.map((h, i) => (
                      <li key={i} className="wrap-any max-w-full rounded-lg border border-line bg-bg px-2.5 py-1 text-xs text-fg/90">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                {link && (
                  <a href={link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                    <span className="wrap-any">{a.linkLabel || 'View'}</span> <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
