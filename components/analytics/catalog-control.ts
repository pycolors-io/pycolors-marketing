export function isCatalogControlAvailable(control: HTMLElement) {
  return (
    document.visibilityState === "visible" &&
    control.isConnected &&
    !control.matches(":disabled") &&
    !control.closest(
      '[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"], [aria-busy="true"], details:not([open])',
    ) &&
    (control.checkVisibility?.({
      opacityProperty: true,
      visibilityProperty: true,
    }) ??
      true)
  );
}
