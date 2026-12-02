import { ArrowUpRight, Award, Copy, FileText } from 'lucide-react';
import type { Certification } from '../../types/portfolio';
import { useAssetUrl } from '../../hooks/useAssetUrl';
import { Modal } from '../../components/ui/Modal';
import { Tag } from '../../components/ui/Display';
import { Button, buttonClass } from '../../components/ui/Button';
import { safeUrl } from '../../utils/url';
import { useClipboard } from '../../hooks/useClipboard';

export function CertificationModal({
  cert,
  open,
  onClose,
}: {
  cert: Certification;
  open: boolean;
  onClose: () => void;
}) {
  const copy = useClipboard();
  const { url: imageUrl } = useAssetUrl(cert.image);
  const { url: pdfUrl } = useAssetUrl(cert.pdfUrl);
  const credentialUrl = safeUrl(cert.credentialUrl);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      testId="certification-modal"
      title={cert.title}
      description={
        <span className="flex flex-wrap items-center gap-2">
          {cert.category && <Tag tone="accent">{cert.category}</Tag>}
          {cert.issuer && <span>{cert.issuer}</span>}
          {cert.date && <span className="font-mono text-xs text-muted">· {cert.date}</span>}
        </span>
      }
      footer={
        <>
          {credentialUrl && (
            <a href={credentialUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'sm')}>
              Verify credential <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {pdfUrl && (
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', 'sm')} data-testid="cert-view-pdf">
              <FileText className="h-3.5 w-3.5" aria-hidden /> View PDF
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-bg">
          {imageUrl ? (
            <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="block h-full w-full" title="Open full image in a new tab">
              <img src={imageUrl} alt={cert.title} className="h-full w-full object-contain p-3 sm:p-5" />
            </a>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted/40">
              <Award className="h-14 w-14" aria-hidden />
            </div>
          )}
        </div>

        {cert.credentialId && (
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-bg px-4 py-3">
            <p className="wrap-any min-w-0 flex-1 font-mono text-xs text-muted">
              Credential ID: <span className="text-fg">{cert.credentialId}</span>
            </p>
            <button
              type="button"
              onClick={() => copy(cert.credentialId ?? '', 'Credential ID')}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-fg"
              aria-label="Copy credential ID"
              data-testid="cert-copy-id"
            >
              <Copy className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}

        {cert.description && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-fg/90 sm:text-base">{cert.description}</p>
        )}
      </div>
    </Modal>
  );
}
