/** Scroll only the tab strip, never the page or the workspace sidebar. */
export function revealActiveTab(tab: HTMLAnchorElement | null) {
  const strip = tab?.parentElement;
  if (!strip || !tab) return;

  const reveal = () => {
    const bounds = strip.getBoundingClientRect();
    const link = tab.getBoundingClientRect();
    if (link.left < bounds.left || link.right > bounds.right) {
      strip.scrollLeft += link.left - bounds.left - (bounds.width - link.width) / 2;
    }
  };

  reveal();
  const observer = new ResizeObserver(reveal);
  observer.observe(strip);
  return () => observer.disconnect();
}
