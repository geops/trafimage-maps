/**
 * Helpers for the keyboard accessibility, see docs/accessibility.md.
 */

/**
 * Returns true if the element is in the document, visible and enabled,
 * so it can receive the focus.
 */
export const isFocusable = (element) => {
  if (
    !element?.focus ||
    !element.isConnected ||
    element === element.ownerDocument?.body ||
    element.disabled
  ) {
    return false;
  }
  // An element hidden with display: none has no client rects.
  return element.getClientRects().length > 0;
};

/**
 * Focus an element without scrolling its (overflow: hidden) ancestors.
 */
export const focusElement = (element) => {
  element?.focus?.({ preventScroll: true });
};
