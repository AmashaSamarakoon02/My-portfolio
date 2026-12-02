import { BarChart3, BookOpen, Globe, Play } from 'lucide-react';
import type { ProjectLink } from '../../types/portfolio';
import { LinkButton } from '../../components/ui/Button';
import { Github } from '../../components/ui/BrandIcons';
import { safeUrl } from '../../utils/url';

const ICONS = { github: Github, demo: Play, live: Globe, report: BarChart3, docs: BookOpen };

export function ProjectLinks({ links, size = 'sm' }: { links: ProjectLink[]; size?: 'sm' | 'md' }) {
  // Demo links come first, then live sites, then everything else in its own order.
  const rank = (l: ProjectLink) => (l.kind === 'demo' ? 0 : l.kind === 'live' ? 1 : 2);
  const valid = links.filter((l) => l.visible && safeUrl(l.url)).sort((a, b) => rank(a) - rank(b));
  if (!valid.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {valid.map((l) => {
        const Icon = ICONS[l.kind] ?? Globe;
        return (
          <LinkButton key={l.id} href={l.url} variant={l.kind === 'demo' ? 'primary' : l.kind === 'live' ? 'outline' : 'secondary'} data-testid={`link-${l.kind}`} size={size} showExternalIcon>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="wrap-any min-w-0">{l.label}</span>
          </LinkButton>
        );
      })}
    </div>
  );
}
