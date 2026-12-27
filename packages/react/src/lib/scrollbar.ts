/** Apply the same persistent scrollbar when a client component only exposes a ref. */
export function scrollbarRef(element: HTMLElement | null) {
  if (!element || element.classList.contains("tact-scrollbar")) return;
  element.classList.add("tact-scrollbar");
  return () => element.classList.remove("tact-scrollbar");
}
