import { CheckCircle2, ClipboardList, UserRound } from 'lucide-react';
import { PROJECT_CATEGORY_LABELS, type Project } from '../../types/portfolio';
import { Modal } from '../../components/ui/Modal';
import { Tag } from '../../components/ui/Display';
import { Button } from '../../components/ui/Button';
import { ProjectLinks } from './ProjectLinks';
import { ProjectThumb, Screenshot } from './ProjectThumb';

export function ProjectDetailsModal({
  project,
  open,
  onClose,
  onOpenTests,
}: {
  project: Project;
  open: boolean;
  onClose: () => void;
  onOpenTests: () => void;
}) {
  const shots = [...new Set((project.screenshots.length ? project.screenshots : [project.thumbnail]).filter(Boolean))];
  const hasTests = project.testCases.some((t) => t.visible) || project.bugReports.some((b) => b.visible);
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      testId="project-modal"
      title={project.title}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <Tag tone="accent">{PROJECT_CATEGORY_LABELS[project.category]}</Tag>
          {project.subtitle && <span>{project.subtitle}</span>}
        </span>
      }
      footer={
        <>
          {hasTests && (
            <Button variant="outline" size="sm" onClick={onOpenTests}>
              <ClipboardList className="h-4 w-4" /> View Sample Test Cases &amp; Bug Report
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {shots.length === 0 && <ProjectThumb src={project.thumbnail} title={project.title} category={project.category} className="rounded-xl border border-line" />}
        <p className="text-sm leading-relaxed text-fg/90 sm:text-base">{project.description}</p>

        <ProjectLinks links={project.links} size="md" />

        {project.role && (
          <div className="flex min-w-0 items-start gap-3 rounded-xl border border-line bg-bg p-3">
            <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-accent2" aria-hidden />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">My role</p>
              <p className="wrap-any text-sm text-fg">{project.role}</p>
            </div>
          </div>
        )}

        {project.contributions.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-fg">My contributions</h3>
            <ul className="space-y-2">
              {project.contributions.map((c, i) => (
                <li key={i} className="flex min-w-0 gap-2 text-sm text-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span className="wrap-any min-w-0">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {project.tags.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-fg">Technologies</h3>
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </div>
        )}

        {shots.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-fg">Screenshots</h3>
            <div className={`grid gap-3 ${shots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {shots.map((s, i) => (
                <Screenshot key={`${s}-${i}`} src={s} alt={`${project.title} screenshot ${i + 1}`} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
