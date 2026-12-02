import { AlertTriangle, Bug, CheckCircle2, CircleSlash, Info, XCircle } from 'lucide-react';
import type { Project, TestCase } from '../../types/portfolio';
import { Modal } from '../../components/ui/Modal';

const STATUS_STYLES: Record<TestCase['status'], { cls: string; Icon: typeof CheckCircle2 }> = {
  Pass: { cls: 'border-accent/40 bg-accent/10 text-accent', Icon: CheckCircle2 },
  Fail: { cls: 'border-danger/40 bg-danger/10 text-danger', Icon: XCircle },
  Blocked: { cls: 'border-warn/40 bg-warn/10 text-warn', Icon: CircleSlash },
};

const SEVERITY: Record<string, string> = {
  Critical: 'border-danger/50 bg-danger/15 text-danger',
  High: 'border-danger/40 bg-danger/10 text-danger',
  Medium: 'border-warn/40 bg-warn/10 text-warn',
  Low: 'border-accent2/40 bg-accent2/10 text-accent2',
};

function StatusPill({ status }: { status: TestCase['status'] }) {
  const { cls, Icon } = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden /> {status}
    </span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className="wrap-any mt-1 text-sm text-fg">{children}</dd>
    </div>
  );
}

export function TestCasesModal({ project, open, onClose }: { project: Project; open: boolean; onClose: () => void }) {
  const cases = project.testCases.filter((t) => t.visible);
  const bugs = project.bugReports.filter((b) => b.visible);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      testId="testcases-modal"
      title="Sample Test Cases & Bug Report"
      description={<span className="wrap-any">{project.title}</span>}
    >
      {project.testDataNote && (
        <div className="mb-6 flex gap-3 rounded-xl border border-accent2/40 bg-accent2/10 p-3 text-sm text-fg" role="note" data-testid="sample-data-note">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent2" aria-hidden />
          <p className="min-w-0">{project.testDataNote}</p>
        </div>
      )}

      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-fg">
        <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden /> Test Cases <span className="font-mono text-xs text-muted">({cases.length})</span>
      </h3>
      <div className="space-y-4">
        {cases.map((tc) => (
          <article key={tc.id} className="min-w-0 rounded-xl border border-line bg-bg p-4" data-testid="test-case">
            <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="font-mono text-xs font-semibold text-accent2">{tc.caseId}</span>
              <StatusPill status={tc.status} />
            </header>
            <h4 className="wrap-any mt-2 font-heading text-sm font-semibold text-fg">{tc.scenario}</h4>
            <dl className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Preconditions">{tc.preconditions || '—'}</Field>
              <Field label="Test Steps">
                <ol className="list-decimal space-y-1 pl-5">
                  {tc.steps.map((s, i) => (
                    <li key={i} className="wrap-any">
                      {s}
                    </li>
                  ))}
                </ol>
              </Field>
              <Field label="Expected Result">{tc.expected}</Field>
              <Field label="Actual Result">{tc.actual}</Field>
            </dl>
          </article>
        ))}
        {!cases.length && <p className="text-sm text-muted">No test cases added yet.</p>}
      </div>

      {bugs.length > 0 && (
        <>
          <h3 className="mb-3 mt-8 flex items-center gap-2 text-base font-semibold text-fg">
            <Bug className="h-4 w-4 text-danger" aria-hidden /> Bug Reports <span className="font-mono text-xs text-muted">({bugs.length})</span>
          </h3>
          <div className="space-y-4">
            {bugs.map((b) => (
              <article key={b.id} className="min-w-0 rounded-xl border border-danger/30 bg-danger/5 p-4" data-testid="bug-report">
                <header className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-danger">{b.bugId}</span>
                  <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${SEVERITY[b.severity]}`}>Severity: {b.severity}</span>
                  <span className="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] text-fg">Priority: {b.priority}</span>
                  {b.relatedCase && <span className="font-mono text-[11px] text-muted">↳ {b.relatedCase}</span>}
                </header>
                <h4 className="wrap-any mt-2 flex items-start gap-2 font-heading text-sm font-semibold text-fg">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
                  {b.title}
                </h4>
                <dl className="mt-3">
                  <Field label="Defect Description">{b.description}</Field>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
