/**
 * Moves focus to a policy section after an in-page TOC jump. The section is
 * made programmatically focusable without adding it to the tab order, so
 * keyboard and screen-reader users continue from the destination instead of
 * losing focus to <body>.
 */
export function focusPolicySection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;

  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus({ preventScroll: true });
}
