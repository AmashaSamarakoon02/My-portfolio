import { SCHEMA_VERSION, type PortfolioData } from '../types/portfolio';

/**
 * Tiny dependency-free schema validator for PortfolioData.
 * Produces readable error paths (e.g. "projects[2].links[0].url: must be a safe http(s) URL").
 * Missing `visible` flags default to true; everything else is required.
 */

type Check = (value: unknown, path: string, errors: string[]) => unknown;

const str =
  (opts: { max?: number; url?: boolean; asset?: boolean; urlOrAsset?: boolean } = {}): Check =>
  (v, path, errors) => {
    if (typeof v !== 'string') {
      errors.push(v === undefined ? `${path}: missing` : `${path}: expected text`);
      return '';
    }
    if (opts.max && v.length > opts.max) errors.push(`${path}: too long (max ${opts.max} characters)`);
    const isAssetRef = (val: string) =>
      val.startsWith('/') && !val.startsWith('//');
    const isSafeUrl = (val: string) => {
      try {
        const u = new URL(val.trim());
        return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol);
      } catch {
        return false;
      }
    };
    if (opts.url && v.trim() !== '' && !isSafeUrl(v)) {
      errors.push(`${path}: must be a valid http, https, mailto, or tel URL`);
    }
    if (opts.asset && v !== '' && !isAssetRef(v)) {
      errors.push(`${path}: invalid asset reference`);
    }
    if (opts.urlOrAsset && v.trim() !== '' && !isAssetRef(v) && !isSafeUrl(v)) {
      errors.push(`${path}: must be a valid URL or asset reference`);
    }
    return v;
  };

/** Optional text: missing → ''. */
const optStr =
  (opts: { max?: number } = {}): Check =>
  (v, path, errors) =>
    v === undefined ? '' : str(opts)(v, path, errors);

const bool =
  (fallback?: boolean): Check =>
  (v, path, errors) => {
    if (v === undefined && fallback !== undefined) return fallback;
    if (typeof v !== 'boolean') {
      errors.push(`${path}: expected true/false`);
      return false;
    }
    return v;
  };

const num: Check = (v, path, errors) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) errors.push(`${path}: expected a number`);
  return v;
};

const oneOf =
  (values: readonly string[]): Check =>
  (v, path, errors) => {
    if (typeof v !== 'string' || !values.includes(v)) errors.push(`${path}: must be one of ${values.join(', ')}`);
    return v;
  };

const arr =
  (item: Check, max = 500): Check =>
  (v, path, errors) => {
    if (!Array.isArray(v)) {
      errors.push(v === undefined ? `${path}: missing` : `${path}: expected a list`);
      return [];
    }
    if (v.length > max) errors.push(`${path}: too many items (max ${max})`);
    return v.map((x, i) => item(x, `${path}[${i}]`, errors));
  };

const obj =
  (shape: Record<string, Check>): Check =>
  (v, path, errors) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) {
      errors.push(v === undefined ? `${path || 'root'}: missing` : `${path || 'root'}: expected an object`);
      return {};
    }
    const input = v as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [key, check] of Object.entries(shape)) {
      out[key] = check(input[key], path ? `${path}.${key}` : key, errors);
    }
    return out;
  };

const T = str({ max: 300 });
const LONG = str({ max: 5000 });
const URL_ = str({ max: 2000, url: true });
const ASSET = str({ asset: true, max: 12_000_000 });
const URL_OR_ASSET = str({ urlOrAsset: true, max: 12_000_000 });
const optArr =
  (itemCheck: Check, max = 500): Check =>
  (v, path, errors) =>
    v === undefined ? [] : arr(itemCheck, max)(v, path, errors);
const item = (shape: Record<string, Check>) => obj({ id: str({ max: 100 }), visible: bool(true), ...shape });

const schema = obj({
  schemaVersion: num,
  updatedAt: str({ max: 64 }),
  profile: obj({
    name: T,
    title: T,
    availability: T,
    showAvailability: bool(true),
    bio: LONG,
    photo: ASSET,
    photoAlt: T,
    metric: obj({ text: T, verified: bool() }),
    cv: ASSET,
    cvFileName: T,
    allureUrl: URL_,
    linkedinUrl: URL_,
    githubUrl: URL_,
    email: str({ max: 254 }),
    location: T,
  }),
  copy: obj({
    aboutText: optStr({ max: 5000 }),
    skillsIntro: LONG,
    certificationsIntro: optStr({ max: 1000 }),
    workIntro: LONG,
    testimonialsIntro: LONG,
    contactHeadline: LONG,
    contactIntro: LONG,
  }),
  skills: arr(
    item({
      title: T,
      description: LONG,
      icon: oneOf(['test', 'api', 'cicd', 'manual', 'code', 'database', 'bug', 'layers', 'brain']),
      skills: arr(item({ name: T })),
    }),
  ),
  projects: arr(
    item({
      title: T,
      subtitle: T,
      category: oneOf(['qa', 'fullstack', 'ai', 'research']),
      featured: bool(false),
      description: LONG,
      role: T,
      contributions: arr(LONG),
      tags: arr(T),
      links: arr(item({ label: T, url: URL_, kind: oneOf(['github', 'demo', 'live', 'report', 'docs']) })),
      thumbnail: ASSET,
      screenshots: arr(ASSET, 20),
      testDataNote: LONG,
      testCases: arr(
        item({
          caseId: T,
          scenario: LONG,
          preconditions: LONG,
          steps: arr(LONG),
          expected: LONG,
          actual: LONG,
          status: oneOf(['Pass', 'Fail', 'Blocked']),
        }),
      ),
      bugReports: arr(
        item({
          bugId: T,
          title: T,
          severity: oneOf(['Critical', 'High', 'Medium', 'Low']),
          priority: oneOf(['P1', 'P2', 'P3', 'P4']),
          relatedCase: T,
          description: LONG,
        }),
      ),
    }),
  ),
  certifications: optArr(
    item({
      title: T,
      issuer: T,
      date: T,
      category: T,
      description: LONG,
      image: ASSET,
      credentialId: optStr({ max: 200 }),
      credentialUrl: URL_,
      pdfUrl: URL_OR_ASSET,
    }),
  ),
  achievements: arr(
    item({
      title: T,
      organization: T,
      period: T,
      status: oneOf(['completed', 'ongoing', 'in-progress', 'submitted', 'presented', 'published']),
      description: LONG,
      highlights: arr(LONG),
      link: URL_,
      linkLabel: T,
    }),
  ),
  testimonials: arr(
    item({
      name: T,
      role: T,
      organization: T,
      relationship: T,
      quote: LONG,
      photo: ASSET,
      placeholder: bool(false),
    }),
  ),
  contacts: arr(
    item({
      kind: oneOf(['linkedin', 'github', 'report', 'email', 'phone', 'location', 'website']),
      label: T,
      value: T,
      url: URL_,
    }),
  ),
});

export type ValidationResult = { ok: true; data: PortfolioData } | { ok: false; errors: string[] };

export function validatePortfolio(input: unknown): ValidationResult {
  const errors: string[] = [];
  const data = schema(input, '', errors) as PortfolioData;
  if (!errors.length && data.schemaVersion > SCHEMA_VERSION) {
    errors.push(`schemaVersion ${data.schemaVersion} is newer than this site supports (${SCHEMA_VERSION}).`);
  }
  if (!errors.length) {
    const ids = new Set<string>();
    const walk = (list: { id: string }[], path: string) =>
      list.forEach((x, i) => {
        if (!x.id) errors.push(`${path}[${i}].id: missing`);
        else if (ids.has(`${path}:${x.id}`)) errors.push(`${path}[${i}].id: duplicate "${x.id}"`);
        ids.add(`${path}:${x.id}`);
      });
    walk(data.skills, 'skills');
    walk(data.projects, 'projects');
    walk(data.certifications, 'certifications');
    walk(data.achievements, 'achievements');
    walk(data.testimonials, 'testimonials');
    walk(data.contacts, 'contacts');
  }
  // Most structural (shallowest) problems first — they usually explain the rest.
  const depth = (e: string) => (e.split(':')[0].match(/[.[]/g) ?? []).length;
  errors.sort((a, b) => depth(a) - depth(b));
  return errors.length ? { ok: false, errors } : { ok: true, data };
}
