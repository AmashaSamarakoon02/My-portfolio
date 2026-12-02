/**
 * Portfolio content schema. Every piece of content lives in a
 * PortfolioData object — UI components only render it.
 *
 * Asset references (`AssetRef`) may be:
 *  - ""                      → no asset (fallback shown)
 *  - "/uploads/<file>"       → file in /public
 */
export type AssetRef = string;

export const SCHEMA_VERSION = 1;

export interface Identified {
  id: string;
  visible: boolean;
}

export interface HeroMetric {
  text: string;
  /** Only shown publicly when true — owner confirms the metric is real. */
  verified: boolean;
}

export interface Profile {
  name: string;
  title: string;
  availability: string;
  showAvailability: boolean;
  bio: string;
  photo: AssetRef;
  photoAlt: string;
  metric: HeroMetric;
  cv: AssetRef;
  cvFileName: string;
  allureUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  email: string;
  location: string;
}

export type SkillIcon = 'test' | 'api' | 'cicd' | 'manual' | 'code' | 'database' | 'bug' | 'layers' | 'brain';

export interface Skill extends Identified {
  name: string;
}

export interface SkillCategory extends Identified {
  title: string;
  description: string;
  icon: SkillIcon;
  skills: Skill[];
}

export type ProjectCategory = 'qa' | 'fullstack' | 'ai' | 'research';

export interface ProjectLink extends Identified {
  label: string;
  url: string;
  kind: 'github' | 'demo' | 'live' | 'report' | 'docs';
}

export interface TestCase extends Identified {
  caseId: string;
  scenario: string;
  preconditions: string;
  steps: string[];
  expected: string;
  actual: string;
  status: 'Pass' | 'Fail' | 'Blocked';
}

export interface BugReport extends Identified {
  bugId: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  relatedCase: string;
  description: string;
}

export interface Project extends Identified {
  title: string;
  subtitle: string;
  category: ProjectCategory;
  featured: boolean;
  description: string;
  role: string;
  contributions: string[];
  tags: string[];
  links: ProjectLink[];
  thumbnail: AssetRef;
  screenshots: AssetRef[];
  /** Optional QA artefact sample (shown in the test-case modal). */
  testCases: TestCase[];
  bugReports: BugReport[];
  /** Label shown above test cases — must state whether data is sample or executed. */
  testDataNote: string;
}

export type AchievementStatus =
  | 'completed'
  | 'ongoing'
  | 'in-progress'
  | 'submitted'
  | 'presented'
  | 'published';

export interface Achievement extends Identified {
  title: string;
  organization: string;
  period: string;
  status: AchievementStatus;
  description: string;
  highlights: string[];
  link: string;
  linkLabel: string;
}

export interface Testimonial extends Identified {
  name: string;
  role: string;
  organization: string;
  relationship: string;
  quote: string;
  photo: AssetRef;
  /** Placeholder cards are clearly marked and never presented as genuine. */
  placeholder: boolean;
}

export type ContactKind = 'linkedin' | 'github' | 'report' | 'email' | 'phone' | 'location' | 'website';

export interface ContactLink extends Identified {
  kind: ContactKind;
  label: string;
  value: string;
  url: string;
}

export interface Certification extends Identified {
  title: string;
  issuer: string;
  date: string;
  category: string;
  description: string;
  image: AssetRef;
  /** ID printed on the certificate (optional). */
  credentialId?: string;
  credentialUrl: string;
  pdfUrl: string;
}

export interface SectionCopy {
  aboutText: string;
  skillsIntro: string;
  certificationsIntro?: string;
  workIntro: string;
  testimonialsIntro: string;
  contactHeadline: string;
  contactIntro: string;
}

export interface PortfolioData {
  schemaVersion: number;
  updatedAt: string;
  profile: Profile;
  copy: SectionCopy;
  skills: SkillCategory[];
  projects: Project[];
  certifications: Certification[];
  achievements: Achievement[];
  testimonials: Testimonial[];
  contacts: ContactLink[];
}

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  qa: 'QA Automation',
  fullstack: 'Full-Stack Development',
  ai: 'AI / Machine Learning',
  research: 'Research',
};

export const ACHIEVEMENT_STATUS_LABELS: Record<AchievementStatus, string> = {
  completed: 'Completed',
  ongoing: 'Ongoing',
  'in-progress': 'In Progress',
  submitted: 'Submitted',
  presented: 'Presented',
  published: 'Published',
};
