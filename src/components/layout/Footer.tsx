import { Mail } from 'lucide-react';
import { Github, Linkedin } from '../ui/BrandIcons';
import { usePortfolio } from '../../hooks/usePortfolio';
import { isValidEmail, safeUrl } from '../../utils/url';

export function Footer() {
  const { profile } = usePortfolio().data;
  const socials = [
    { href: safeUrl(profile.githubUrl), label: 'GitHub', Icon: Github, external: true },
    { href: safeUrl(profile.linkedinUrl), label: 'LinkedIn', Icon: Linkedin, external: true },
    { href: isValidEmail(profile.email) ? `mailto:${profile.email}` : null, label: 'Email', Icon: Mail, external: false },
  ].filter((s) => s.href);

  return (
    <footer className="chrome border-t border-line bg-bg">
      <div className="container-page flex flex-col-reverse items-center gap-4 py-8 sm:flex-row sm:justify-between">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <ul className="flex gap-1">
          {socials.map(({ href, label, Icon, external }) => (
            <li key={label}>
              <a
                href={href!}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={external ? `${label} (opens in a new tab)` : label}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-accent"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
