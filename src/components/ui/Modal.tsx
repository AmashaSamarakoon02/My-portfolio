import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Render as right-side drawer on large screens (used by the editor). */
  variant?: 'dialog' | 'drawer';
  testId?: string;
  /** Prevent closing on overlay click (e.g. unsaved forms). */
  dismissable?: boolean;
}

const sizes = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl', xl: 'sm:max-w-5xl' };

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let openCount = 0;

/** Accessible modal: focus trap, Esc to close, scroll lock, focus restore, mobile-safe sizing. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', variant = 'dialog', testId, dismissable = true }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    openCount += 1;
    document.body.style.overflow = 'hidden';

    const focusFirst = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel.querySelector<HTMLElement>(FOCUSABLE);
      (target ?? panel).focus();
    };
    const raf = requestAnimationFrame(focusFirst);

    const onKey = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      // Only the top-most modal handles keys.
      const all = document.querySelectorAll('[data-modal-panel]');
      if (all[all.length - 1] !== panel) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      openCount -= 1;
      if (openCount <= 0) {
        openCount = 0;
        document.body.style.overflow = '';
      }
      previous?.focus?.();
    };
  }, [open]);

  const isDrawer = variant === 'drawer';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`fixed inset-0 z-[80] flex ${isDrawer ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-4'}`}>
          <motion.div
            className={`absolute inset-0 ${isDrawer ? 'bg-black/30' : 'bg-black/60 backdrop-blur-sm'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dismissable && onClose()}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            data-modal-panel
            data-testid={testId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            initial={isDrawer ? { x: 40, opacity: 0 } : { y: 24, opacity: 0 }}
            animate={isDrawer ? { x: 0, opacity: 1 } : { y: 0, opacity: 1 }}
            exit={isDrawer ? { x: 40, opacity: 0 } : { y: 24, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={
              isDrawer
                ? 'relative flex h-[100dvh] w-full min-w-0 flex-col border-l border-line bg-card shadow-2xl sm:max-w-2xl'
                : `relative flex max-h-[92dvh] w-full min-w-0 flex-col rounded-t-2xl border border-line bg-card shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl ${sizes[size]}`
            }
          >
            <div className="flex items-start gap-3 border-b border-line px-4 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="wrap-any font-heading text-lg font-semibold text-fg">
                  {title}
                </h2>
                {description && (
                  <div id={descId} className="mt-1 text-sm text-muted">
                    {description}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="-mr-1 shrink-0 rounded-lg p-2 text-muted hover:bg-elevated hover:text-fg"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">{children}</div>
            {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3 sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
