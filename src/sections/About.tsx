import { Briefcase, CircleCheck, MapPin } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';
import { SectionHeading } from '../components/ui/Display';
import { Achievements } from './about/Achievements';
import { TestimonialsBlock } from './about/TestimonialsBlock';

export function About() {
  const { data } = usePortfolio();
  const { profile, copy } = data;
  const paragraphs = (copy.aboutText || profile.bio)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const facts = [
    { label: 'Role', value: profile.title, Icon: Briefcase },
    { label: 'Location', value: profile.location, Icon: MapPin },
    { label: 'Availability', value: profile.showAvailability ? profile.availability : '', Icon: CircleCheck },
  ].filter((f) => f.value);

  return (
    <section id="about" aria-labelledby="about-title" className="section section-tint">
      <div className="container-page">
        <SectionHeading index="02" eyebrow="About" id="about-title" title="About Me" />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="min-w-0">
            <div className="space-y-4 text-base leading-relaxed text-fg/85 sm:text-lg" data-testid="about-text">
              {paragraphs.map((p, i) => (
                <p key={i} className="wrap-any">
                  {p}
                </p>
              ))}
            </div>

            {facts.length > 0 && (
              <dl className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card" data-testid="about-facts">
                {facts.map(({ label, value, Icon }) => (
                  <div key={label} className="flex min-w-0 items-start gap-4 px-5 py-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sand/50 bg-sand/10 text-accent2">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{label}</dt>
                      <dd className="wrap-any mt-0.5 text-sm font-medium text-fg">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <Achievements />
        </div>

        <TestimonialsBlock />
      </div>
    </section>
  );
}
