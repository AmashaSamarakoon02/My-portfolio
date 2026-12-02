import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, MapPin } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';
import { useAssetUrl } from '../hooks/useAssetUrl';
import { initials } from '../components/ui/Display';
import { buttonClass } from '../components/ui/Button';
import { Github, Linkedin } from '../components/ui/BrandIcons';
import { safeUrl } from '../utils/url';

/**
 * Circular portrait; initials fallback when no photo is set.
 * The photo has a white background: `mix-blend-multiply` lets the soft studio
 * backdrop show through it, so the backdrop stays light in both themes.
 */
function Portrait({ src, name, alt }: { src: string; name: string; alt: string }) {
  const { url } = useAssetUrl(src);
  return (
    <div className="studio relative isolate aspect-square w-full overflow-hidden rounded-full">
      {url ? (
        <img src={url} alt={alt} className="h-full w-full origin-top translate-y-[7%] scale-[1.16] object-cover object-top mix-blend-multiply" data-testid="hero-photo" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3" role="img" aria-label={alt}>
          <span
            className="flex h-32 w-32 items-center justify-center rounded-full font-heading text-5xl font-extrabold text-[#0F172A] sm:h-36 sm:w-36"
          >
            {initials(name)}
          </span>
        </div>
      )}
    </div>
  );
}

export function Hero() {
  const { data } = usePortfolio();
  const { profile } = data;
  const { url: cvUrl } = useAssetUrl(profile.cv);
  const github = safeUrl(profile.githubUrl);
  const linkedin = safeUrl(profile.linkedinUrl);
  const socialBtn =
    'inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-accent';

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate">
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="order-2 min-w-0 lg:order-1"
        >
          <p className="eyebrow mb-3">Hi, I&apos;m</p>
          <h1 id="hero-title" className="wrap-any text-4xl font-extrabold leading-[1.05] text-fg sm:text-5xl lg:text-6xl">
            {profile.name}
          </h1>
          {profile.title && <p className="mt-4 font-heading text-lg font-semibold text-accent sm:text-xl">{profile.title}</p>}
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{profile.bio}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className={buttonClass('primary', 'lg')} data-testid="cta-work">
              View My Work <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            <a href="#contact" className={buttonClass('outline', 'lg')} data-testid="cta-contact">
              Contact Me <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            {cvUrl && (
              <a href={cvUrl} download={profile.cvFileName || 'CV.pdf'} className={buttonClass('secondary', 'lg')} data-testid="cta-cv">
                <Download className="h-4 w-4" aria-hidden /> Download CV
              </a>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className={socialBtn}>
                <Linkedin className="h-4 w-4" /> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className={socialBtn}>
                <Github className="h-4 w-4" /> GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {profile.location && (
              <span className="inline-flex min-w-0 items-center gap-1.5 px-1 text-sm text-muted">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                <span className="min-w-0">{profile.location.split('—')[0].trim()}</span>
              </span>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="order-1 mx-auto w-full min-w-0 max-w-[208px] sm:max-w-[256px] lg:order-2 lg:max-w-[288px]"
        >
          {/* Bronze ring, a gap in the page colour, and a soft glow. */}
          <div className="rounded-full bg-gradient-to-br from-sand via-sand/60 to-sand/30 p-[2px] shadow-[0_0_56px_-8px_rgb(var(--sand)/0.5)]">
            <div className="rounded-full bg-bg p-1.5">
              <Portrait src={profile.photo} name={profile.name} alt={profile.photoAlt || profile.name} />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
