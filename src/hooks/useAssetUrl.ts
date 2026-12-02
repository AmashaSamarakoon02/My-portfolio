import { safeUrl } from '../utils/url';

/** Turns an AssetRef into a usable URL: a file in /public ("/…") or a safe web link. */
export function useAssetUrl(ref: string | undefined): { url: string | null } {
  if (!ref) return { url: null };
  if (ref.startsWith('/') && !ref.startsWith('//')) return { url: ref };
  return { url: safeUrl(ref) };
}
