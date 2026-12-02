import raw from './portfolio.json';
import type { PortfolioData } from '../types/portfolio';
import { validatePortfolio } from '../utils/validate';

const result = validatePortfolio(raw);
if (!result.ok) {
  // Fail loudly in development if the bundled config is malformed.
  console.error('Bundled portfolio.json is invalid:', result.errors);
}

/** The site content. */
export const PORTFOLIO: PortfolioData = result.ok ? result.data : (raw as unknown as PortfolioData);
