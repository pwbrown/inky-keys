/**
 * ⌘. (Ctrl+. off Apple devices) does whatever Escape does (M44). An iPad's
 * Magic Keyboard and some compact keyboards have no Escape key, and iPadOS and
 * macOS already treat ⌘. as Cancel. It can never be a typed character.
 *
 * Rather than teach every dialog a second key, the shortcut is caught first
 * and handed on as an Escape press to whatever has focus, so the game, the
 * menus and every dialog react to it as they already do to Escape.
 */
export interface CancelKeyLike {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}

/** ⌘. or Ctrl+. (with Shift too, where "." needs it, as on AZERTY); not AltGr or Option. */
export const isCancelShortcut = (e: CancelKeyLike): boolean => e.key === '.' && (e.metaKey || e.ctrlKey) && !e.altKey;

/** Starts listening on `target`. Returns a function that stops listening. */
export function listenForCancelShortcut(target: Window): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (!isCancelShortcut(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const into = (document.activeElement as HTMLElement | null) ?? document.body;
    into.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
  };
  // Capture, so it's seen before any other key handler.
  target.addEventListener('keydown', onKeyDown, true);
  return () => target.removeEventListener('keydown', onKeyDown, true);
}
