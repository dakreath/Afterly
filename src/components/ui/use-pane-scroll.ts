import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * The page scrolls inside a pane, not in the browser window, so the browser no longer handles this:
 * a new page starts at the top, and Back or Forward returns to where you were. The pane also takes
 * the focus on a page change, so the arrow, Space and Page Down keys scroll it straight away.
 */
export function usePaneScroll(paneRef: RefObject<HTMLElement | null>, pathname: string) {
  const positions = useRef(new Map<string, number>());
  const linkClicked = useRef(false);

  useLayoutEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const top = linkClicked.current ? 0 : positions.current.get(pathname) ?? 0;
    linkClicked.current = false;
    pane.scrollTo({ top, behavior: "instant" });
    // Next.js keeps the last page in the document but hidden, so a focus left in there counts as lost.
    const focused = document.activeElement;
    if (!focused || !pane.contains(focused) || !focused.checkVisibility()) pane.focus({ preventScroll: true });

    const remember = () => positions.current.set(pathname, pane.scrollTop);
    // Next.js changes the page before the browser reports Back, so Back can't be noticed in time.
    // A click on a link to another page can: anything else is Back, Forward or a brand-new page.
    const noticeLink = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey;
      if (link && !opensElsewhere && link.pathname !== pathname) linkClicked.current = true;
    };
    pane.addEventListener("scroll", remember, { passive: true });
    document.addEventListener("click", noticeLink, { capture: true });
    return () => {
      pane.removeEventListener("scroll", remember);
      document.removeEventListener("click", noticeLink, { capture: true });
    };
  }, [paneRef, pathname]);
}
