import { useCallback } from 'react';
import { useToast } from './useToast';

export function useClipboard() {
  const { toast } = useToast();
  return useCallback(
    async (text: string, label = 'Text') => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          ta.remove();
          if (!ok) throw new Error('copy failed');
        }
        toast(`${label} copied to clipboard`);
        return true;
      } catch {
        toast(`Could not copy ${label.toLowerCase()}. Please copy it manually.`, 'error');
        return false;
      }
    },
    [toast],
  );
}
