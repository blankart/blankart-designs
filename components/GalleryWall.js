import { useEffect, useLayoutEffect, useRef } from "react";
import { justify } from "../lib/justify";
import { isTall } from "../lib/site";
import useLightbox from "./useLightbox";

// Every design of a category; each one opens the full-screen viewer.
export default function GalleryWall({ name, images }) {
  const total = images.length;
  const items = images.map((image, i) => ({ ...image, alt: `${name} design ${i + 1} of ${total}` }));
  const [open, viewer] = useLightbox(items);
  const list = useRef(null);
  const ratios = useRef([]);
  ratios.current = images.map((image) => image.w / image.h);

  useLayoutEffect(() => {
    if (list.current) justify(list.current, ratios.current);
  }, [images]);

  useEffect(() => {
    const node = list.current;
    if (!node) return undefined;
    let width = node.getBoundingClientRect().width;
    let frame = 0;
    const resizer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      cancelAnimationFrame(frame);
      // Next frame, so that changing the list's height does not happen inside the observer.
      frame = requestAnimationFrame(() => justify(node, ratios.current));
    });
    resizer.observe(node);
    return () => { cancelAnimationFrame(frame); resizer.disconnect(); };
  }, []);

  const piece = (item, i, { className, style, extra }) => {
    const label = `Open ${name} design ${i + 1} of ${total} full screen`;
    return (
      <button type="button" className={className} style={style} aria-label={extra ? `View full page: ${label}` : label}
        onClick={(event) => open(i, event.currentTarget)}>
        <img src={item.src} alt="" width={item.w} height={item.h} loading={i < 3 ? "eager" : "lazy"}
          style={{ background: item.bg || "#1a0d11" }} />
        {extra}
      </button>
    );
  };

  let wall;
  if (total === 1) {
    const [item] = items;
    const ratio = item.w / item.h;
    wall = isTall(item)
      ? piece(item, 0, { className: "piece single page", extra: <span className="btn full-page">View full page</span> })
      : piece(item, 0, {
        className: "piece single",
        style: { width: `min(100%, ${Math.round(720 * ratio)}px, ${Math.round(85 * ratio)}vh)`, height: "auto", aspectRatio: ratio },
      });
  } else {
    wall = (
      <ul className="justified" aria-label={`${name} designs`} ref={list}>
        {items.map((item, i) => (
          <li key={item.src} style={{ "--ratio": item.w / item.h }}>{piece(item, i, { className: "piece" })}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className={"gallery" + (total === 1 ? " is-single" : "")}>
      {wall}
      {viewer}
    </div>
  );
}
