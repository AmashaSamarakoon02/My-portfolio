import { PORTFOLIO } from '../data/defaults';

/** Site content. Always comes straight from src/data/portfolio.json. */
export function usePortfolio() {
  return { data: PORTFOLIO };
}
