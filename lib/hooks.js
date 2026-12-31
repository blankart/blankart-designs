import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// False on the server and during the first draw, so the two always match.
export function useMediaQuery(query) {
  const subscribe = useCallback((change) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
export const scrollBehavior = (smooth) =>
  (smooth && !window.matchMedia(reducedMotionQuery).matches ? "smooth" : "instant");

// A native horizontal scroller with one child per slide.
export function useSlider(count, onUser) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const current = useRef(0);
  const settle = useRef(0);
  const user = useRef(onUser);
  user.current = onUser;

  const align = useCallback((smooth) => {
    const track = trackRef.current;
    const slide = track?.children[current.current];
    if (slide) track.scrollTo({ left: slide.offsetLeft, behavior: scrollBehavior(smooth) });
  }, []);

  // The target comes from the tracked index, so rapid clicks add up correctly.
  const go = useCallback((target, smooth = true) => {
    clearTimeout(settle.current);
    current.current = (target + count) % count;
    align(smooth);
    setIndex(current.current);
  }, [align, count]);

  const step = useCallback((by) => go(current.current + by), [go]);

  useEffect(() => {
    const track = trackRef.current;
    let width = 0;
    // Once scrolling stops, a different position means the visitor swiped or used the keyboard.
    const onScroll = () => {
      clearTimeout(settle.current);
      settle.current = setTimeout(() => {
        const slideWidth = track.getBoundingClientRect().width;
        if (!slideWidth) return;
        const found = Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / slideWidth)));
        if (found === current.current) return;
        current.current = found;
        setIndex(found);
        user.current?.();
      }, 150);
    };
    const resizer = new ResizeObserver(() => {
      if (!track.clientWidth || track.clientWidth === width) return;
      width = track.clientWidth;
      clearTimeout(settle.current);
      align(false);
    });
    track.addEventListener("scroll", onScroll, { passive: true });
    resizer.observe(track);
    return () => {
      clearTimeout(settle.current);
      resizer.disconnect();
      track.removeEventListener("scroll", onScroll);
    };
  }, [align, count]);

  return { trackRef, index, go, step };
}

// Advances on a timer until the visitor takes over, hovers, focuses or leaves the tab.
export function useAutoplay(delay, advance) {
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduced = useMediaQuery(reducedMotionQuery);
  const next = useRef(advance);
  next.current = advance;

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (stopped || hovered || focused || hidden || reduced) return undefined;
    const timer = setInterval(() => next.current(), delay);
    return () => clearInterval(timer);
  }, [delay, stopped, hovered, focused, hidden, reduced]);

  // Spread onto the parts that pause the timer while in use.
  const area = {
    onPointerEnter: (event) => { if (event.pointerType === "mouse") setHovered(true); },
    onPointerLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); },
  };

  return {
    area,
    playing: !stopped,
    reduced,
    stop: () => setStopped(true),
    toggle: () => setStopped((value) => !value),
  };
}
