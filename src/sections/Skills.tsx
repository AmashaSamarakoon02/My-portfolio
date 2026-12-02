import { Brain, Bug, ClipboardCheck, Code2, Database, FlaskConical, Layers, Network, Workflow, type LucideIcon } from 'lucide-react';
import type { SkillIcon } from '../types/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import { useVisibleItems } from '../hooks/useVisibleItems';
import { SectionHeading } from '../components/ui/Display';

export const SKILL_ICONS: Record<SkillIcon, { Icon: LucideIcon; label: string }> = {
  test: { Icon: FlaskConical, label: 'Test automation' },
  api: { Icon: Network, label: 'API' },
  cicd: { Icon: Workflow, label: 'CI/CD' },
  manual: { Icon: ClipboardCheck, label: 'Manual QA' },
  code: { Icon: Code2, label: 'Code' },
  database: { Icon: Database, label: 'Database' },
  bug: { Icon: Bug, label: 'Bug' },
  layers: { Icon: Layers, label: 'Layers' },
  brain: { Icon: Brain, label: 'AI / ML' },
};

export function Skills() {
  const { data } = usePortfolio();
  const categories = useVisibleItems(data.skills);

  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="container-page">
        <SectionHeading index="03" eyebrow="Technical Skills" id="skills-title" title="Technical Skills & QA Expertise" intro={data.copy.skillsIntro} />
        {categories.length === 0 ? (
          <p className="text-muted">No skill categories yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {categories.map((cat, i) => {
              const { Icon } = SKILL_ICONS[cat.icon] ?? SKILL_ICONS.code;
              const skills = cat.skills.filter((s) => s.visible);
              return (
                <article
                  key={cat.id}
                  className="card group min-w-0 p-6 sm:p-7"
                  data-testid="skill-card"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                      </div>
                      <h3 className="wrap-any mt-0.5 text-lg font-semibold text-fg">{cat.title}</h3>
                      {cat.description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{cat.description}</p>}
                    </div>
                  </div>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${cat.title} skills`}>
                    {skills.map((s) => (
                      <li
                        key={s.id}
                        className="wrap-any max-w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 font-mono text-xs text-fg/90 transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
