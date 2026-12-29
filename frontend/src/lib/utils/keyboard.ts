export function hideKeyboard(): void {
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur()
}
