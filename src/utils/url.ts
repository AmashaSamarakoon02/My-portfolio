const ALLOWED = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/** Returns a safe absolute URL (http/https/mailto/tel) or null. Blocks javascript:, data:, etc. */
export function safeUrl(input: string | undefined | null): string | null {
  if (!input) return null;
  const value = input.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return ALLOWED.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function isValidEmail(input: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.trim());
}
