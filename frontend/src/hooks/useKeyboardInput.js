import { useEffect } from 'react';

/**
 * Wires physical keyboard input (letters, Backspace, Enter) to the
 * provided handlers. Ignores input while the user is typing into a
 * real form field elsewhere on the page.
 */
export function useKeyboardInput({ onLetter, onBackspace, onEnter, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Enter') {
        // Stops the browser from also "clicking" whatever on-screen
        // keyboard button currently has focus (native buttons activate
        // on Enter by default), which would otherwise race against this.
        e.preventDefault();
        onEnter?.();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace?.();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        onLetter?.(e.key.toLowerCase());
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onLetter, onBackspace, onEnter, enabled]);
}
