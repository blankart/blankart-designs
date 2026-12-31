// Poster type: sizes giant headings so they fill their space without breaking a word.
// Components register headings with useFit; the layout runs refit() after each page is drawn
// and again when the window, the fonts or the motion setting change.
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const items = new Set();
const afterFit = new Set();

export const matches = (query) => window.matchMedia(query).matches;
export const WIDE = "(min-width: 800px)";
export const isWide = () => matches(WIDE);

function fitOne(node, { units, max, maxHeight, when }) {
  if (when && !when()) {
    node.style.fontSize = "";
    return null;
  }
  const available = node.clientWidth;
  if (!available) return null;
  node.style.fontSize = "100px";
  const widest = Math.max(0, ...Array.from(node.querySelectorAll(units ? units() : ".u"), (unit) => unit.offsetWidth));
  if (!widest) return null;
  let size = (100 * available * 0.995) / widest;
  if (max) size = Math.min(size, max());
  node.style.fontSize = `${size}px`;
  const limit = maxHeight ? maxHeight() : 0;
  while (limit && size > 24 && node.offsetHeight > limit) {
    size *= 0.95;
    node.style.fontSize = `${size}px`;
  }
  return size;
}

// Headings in the same group all take the size of the one with the least room.
export function refit() {
  const groups = new Map();
  items.forEach(({ node, options }) => {
    const size = fitOne(node, options.current);
    const { group } = options.current;
    if (group && size) groups.set(group, [...(groups.get(group) || []), { node, size }]);
  });
  groups.forEach((members) => {
    const size = Math.min(...members.map((member) => member.size));
    members.forEach(({ node }) => { node.style.fontSize = `${size}px`; });
  });
  afterFit.forEach((run) => run());
}

// Returns a ref for the heading. units: what must stay on one line.
export function useFit(options = {}) {
  const latest = useRef(options);
  latest.current = options;
  const item = useRef(null);
  return useCallback((node) => {
    if (item.current) items.delete(item.current);
    item.current = node ? { node, options: latest } : null;
    if (item.current) items.add(item.current);
  }, []);
}

// Runs after every refit, once headings have their final size.
export function useAfterFit(run) {
  useLayoutEffect(() => {
    afterFit.add(run);
    return () => { afterFit.delete(run); };
  }, [run]);
}

export function useFitEvents(mainRef) {
  useEffect(() => {
    let frame = 0;
    let width = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refit);
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", later);
    motion.addEventListener("change", later);
    document.fonts.addEventListener("loadingdone", later);
    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) later(); });
    // Also catches width changes without a window resize, such as a scrollbar appearing.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      later();
    });
    observer.observe(mainRef.current);
    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", later);
      motion.removeEventListener("change", later);
      document.fonts.removeEventListener("loadingdone", later);
    };
  }, [mainRef]);
}
