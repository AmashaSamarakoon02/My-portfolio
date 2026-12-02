import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ClipboardList, Star } from 'lucide-react';
import { PROJECT_CATEGORY_LABELS, type Project, type ProjectCategory } from '../types/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import { useVisibleItems } from '../hooks/useVisibleItems';
import { SectionHeading, Tag } from '../components/ui/Display';
import { Button } from '../components/ui/Button';
import { ProjectThumb } from './work/ProjectThumb';
import { ProjectLinks } from './work/ProjectLinks';
import { ProjectDetailsModal } from './work/ProjectDetailsModal';
import { TestCasesModal } from './work/TestCasesModal';

type Filter = 'all' | ProjectCategory;
/** The first few projects get large alternating rows; the rest go in a compact grid. */
const LEAD_COUNT = 3;
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  ...(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]).map((id) => ({ id, label: PROJECT_CATEGORY_LABELS[id] })),
];

function ProjectCard({ project, lead, flip, onDetails, onTests }: { project: Project; lead: boolean; flip: boolean; onDetails: () => void; onTests: () => void }) {
  const hasTests = project.testCases.some((t) => t.visible) || project.bugReports.some((b) => b.visible);
  const images = useMemo(() => [...new Set([project.thumbnail, ...project.screenshots].filter(Boolean))], [project.thumbnail, project.screenshots]);
  const hasImage = images.length > 0;
  const split = lead && hasImage; // side-by-side only when there is an image
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className={`card group flex min-w-0 flex-col overflow-hidden ${
        lead ? `col-span-full ${split ? (flip ? 'lg:flex-row-reverse' : 'lg:flex-row') : ''}` : ''
      }`}
      data-testid="project-card"
      data-category={project.category}
    >
      <div className={`relative min-w-0 ${split ? 'lg:w-[52%] lg:shrink-0' : ''}`}>
        <ProjectThumb
          images={images}
          title={project.title}
          category={project.category}
          onOpen={hasImage ? onDetails : undefined}
          className={`border-b border-line ${split ? `lg:h-full lg:border-b-0 ${flip ? 'lg:border-l' : 'lg:border-r'}` : ''}`}
        />
        <div className={`pointer-events-none absolute flex flex-wrap gap-1.5 ${hasImage ? 'right-3 top-1' : 'right-4 top-1/2 -translate-y-1/2'}`}>
          {project.featured && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#D2A976] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F1B2D]">
              <Star className="h-3 w-3" aria-hidden /> Flagship
            </span>
          )}
        </div>
      </div>
      <div className={`flex min-w-0 flex-1 flex-col p-5 sm:p-6 ${split ? 'lg:justify-center lg:p-10' : ''}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="accent">{PROJECT_CATEGORY_LABELS[project.category]}</Tag>
          {project.subtitle && <span className="font-mono text-[11px] text-muted">{project.subtitle}</span>}
        </div>
        <h3 className={`wrap-any mt-3 text-lg font-semibold leading-snug text-fg ${lead ? 'sm:text-2xl' : ''}`}>{project.title}</h3>
        <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted">{project.description}</p>
        {project.role && (
          <p className="wrap-any mt-3 text-xs text-muted">
            <span className="font-mono uppercase tracking-wider text-accent2">Role · </span>
            {project.role}
          </p>
        )}
        {project.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.tags.slice(0, lead ? 6 : 4).map((t) => (
              <li key={t} className="min-w-0 max-w-full">
                <Tag>{t}</Tag>
              </li>
            ))}
            {project.tags.length > (lead ? 6 : 4) && (
              <li>
                <Tag>+{project.tags.length - (lead ? 6 : 4)}</Tag>
              </li>
            )}
          </ul>
        )}
        <div className={`flex flex-col gap-3 pt-5 ${split ? '' : 'mt-auto'}`}>
          {hasTests && (
            <Button variant="outline" size="md" onClick={onTests} className="w-full sm:w-auto sm:self-start" data-testid="open-testcases">
              <ClipboardList className="h-4 w-4" aria-hidden /> View Sample Test Cases &amp; Bug Report
            </Button>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <ProjectLinks links={project.links} />
            <Button variant="ghost" size="sm" onClick={onDetails} data-testid="open-details" aria-label={`View details for ${project.title}`}>
              Details <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Projects() {
  const { data } = usePortfolio();
  const projects = useVisibleItems(data.projects);
  const [filter, setFilter] = useState<Filter>('all');
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [testsId, setTestsId] = useState<string | null>(null);

  const available = useMemo(() => new Set(projects.map((p) => p.category)), [projects]);
  const filters = FILTERS.filter((f) => f.id === 'all' || available.has(f.id));
  const shown = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
  const details = data.projects.find((p) => p.id === detailsId);
  const tests = data.projects.find((p) => p.id === testsId);

  return (
    <section id="projects" aria-labelledby="projects-title" className="section section-tint">
      <div className="container-page">
        <SectionHeading index="04" eyebrow="Projects" id="projects-title" title="Projects & Work Samples" intro={data.copy.workIntro} />

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              data-testid={`filter-${f.id}`}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                filter === f.id ? 'border-accent bg-accent text-onaccent' : 'border-line text-muted hover:border-accent/50 hover:text-fg'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.flatMap((p, i) => [
              i === LEAD_COUNT && (
                <motion.p layout key="more-projects" className="col-span-full mt-6 font-heading text-xl font-bold text-fg sm:text-2xl">
                  More projects
                </motion.p>
              ),
              <ProjectCard key={p.id} project={p} lead={i < LEAD_COUNT} flip={i % 2 === 1} onDetails={() => setDetailsId(p.id)} onTests={() => setTestsId(p.id)} />,
            ])}
          </AnimatePresence>
        </motion.div>
        {shown.length === 0 && <p className="text-muted">No projects in this category yet.</p>}
      </div>

      {details && (
        <ProjectDetailsModal
          project={details}
          open={!!detailsId}
          onClose={() => setDetailsId(null)}
          onOpenTests={() => {
            setDetailsId(null);
            setTestsId(details.id);
          }}
        />
      )}
      {tests && <TestCasesModal project={tests} open={!!testsId} onClose={() => setTestsId(null)} />}
    </section>
  );
}
