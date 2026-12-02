import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Award, FileText } from 'lucide-react';
import type { Certification } from '../types/portfolio';
import { usePortfolio } from '../hooks/usePortfolio';
import { useAssetUrl } from '../hooks/useAssetUrl';
import { useVisibleItems } from '../hooks/useVisibleItems';
import { buttonClass } from '../components/ui/Button';
import { SectionHeading, Tag } from '../components/ui/Display';
import { safeUrl } from '../utils/url';
import { CertificationModal } from './work/CertificationModal';

function CertPreview({ src, title }: { src: string; title: string }) {
  const { url } = useAssetUrl(src);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-bg">
      {url ? (
        <img
          src={url}
          alt={title}
          loading="lazy"
          className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="grid-bg flex h-full w-full items-center justify-center text-muted/40" aria-hidden>
          <Award className="h-12 w-12" />
        </div>
      )}
    </div>
  );
}

function CertificationCard({ cert, onOpen }: { cert: Certification; onOpen: () => void }) {
  const { url: pdfUrl } = useAssetUrl(cert.pdfUrl);
  const credentialUrl = safeUrl(cert.credentialUrl);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className="card group flex min-w-0 flex-col overflow-hidden"
      data-testid="certification-card"
      data-category={cert.category}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={`View certificate: ${cert.title}`}
      >
        <CertPreview src={cert.image} title={cert.title} />

        <div className="flex min-w-0 flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-2">
            {cert.category && <Tag tone="accent">{cert.category}</Tag>}
            {cert.date && <span className="font-mono text-[11px] text-muted">{cert.date}</span>}
          </div>
          <h3 className="wrap-any mt-3 line-clamp-2 text-base font-semibold leading-snug text-fg sm:text-lg">{cert.title}</h3>
          {cert.issuer && <p className="wrap-any mt-1 text-sm font-medium text-accent2">{cert.issuer}</p>}
          {cert.credentialId && (
            <p className="wrap-any mt-2 font-mono text-[11px] text-muted" data-testid="cert-id">
              Credential ID: <span className="text-fg">{cert.credentialId}</span>
            </p>
          )}
          {cert.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{cert.description}</p>}

        </div>
      </button>

      {/* Same place on every card: the links open directly, the rest of the card opens the pop-up. */}
      <div className="mt-auto flex min-h-[3.75rem] flex-wrap items-center gap-2 border-t border-line px-5 py-3" data-testid="cert-footer">
        {credentialUrl && (
          <a href={credentialUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'sm')} data-testid="cert-verify">
            Verify credential <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">
              for {cert.title} (opens in a new tab)
            </span>
          </a>
        )}
        {pdfUrl && (
          <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('outline', 'sm')} data-testid="cert-pdf">
            <FileText className="h-3.5 w-3.5" aria-hidden /> View PDF
            <span className="sr-only">
              of {cert.title} (opens in a new tab)
            </span>
          </a>
        )}
      </div>
    </motion.article>
  );
}

export function Certifications() {
  const { data } = usePortfolio();
  const certs = useVisibleItems(data.certifications ?? []);
  const [filter, setFilter] = useState<string>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const c of certs) {
      if (c.category.trim()) seen.add(c.category.trim());
    }
    return ['all', ...seen];
  }, [certs]);

  const effectiveFilter = categories.includes(filter) ? filter : 'all';
  const shown = effectiveFilter === 'all' ? certs : certs.filter((c) => c.category.trim() === effectiveFilter);
  const activeCert = (data.certifications ?? []).find((c) => c.id === activeId);

  if (certs.length === 0) return null;

  return (
    <section id="certifications" aria-labelledby="certifications-title" className="section">
      <div className="container-page">
        <SectionHeading
          index="05"
          eyebrow="Certifications"
          id="certifications-title"
          title="Certifications & Credentials"
          intro={data.copy.certificationsIntro}
        />

        {categories.length > 2 && (
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter certifications by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={effectiveFilter === cat}
                data-testid={`cert-filter-${cat === 'all' ? 'all' : cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                  effectiveFilter === cat ? 'border-accent bg-accent text-onaccent' : 'border-line text-muted hover:border-accent/50 hover:text-fg'
                }`}
              >
                {cat === 'all' ? 'All Certificates' : cat}
              </button>
            ))}
          </div>
        )}

        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((c) => (
              <CertificationCard key={c.id} cert={c} onOpen={() => setActiveId(c.id)} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {activeCert && <CertificationModal cert={activeCert} open={!!activeId} onClose={() => setActiveId(null)} />}
    </section>
  );
}
