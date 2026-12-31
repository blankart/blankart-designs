import { useEffect, useRef } from "react";
import { useSlider } from "../lib/hooks";
import { isTall } from "../lib/site";
import { IconButton } from "./Icon";

// The full-screen viewer. It exists only while open.
export default function Lightbox({ items, start, onClose }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const slider = useSlider(items.length);
  const { go } = slider;
  const many = items.length > 1;

  useEffect(() => {
    const box = dialog.current;
    document.documentElement.classList.add("box-locked");
    if (!box.open) box.showModal();
    closeButton.current.focus();
    go(start, false);
    return () => {
      document.documentElement.classList.remove("box-locked");
      if (box.open) box.close();
    };
  }, [go, start]);

  const close = () => dialog.current.close();

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label="Full screen picture viewer"
      // Ignored if the viewer was reopened before this event arrived.
      onClose={() => { if (!dialog.current?.open) onClose(); }}
      // A click on anything that is not the picture or a button counts as the backdrop.
      onClick={(event) => { if (!event.target.closest("img, button, .count")) close(); }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        slider.step(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="box-top">
        <button type="button" className="round" aria-label="Close" ref={closeButton} onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <div className="track" role="region" aria-roledescription="carousel" aria-label="Full screen pictures" ref={slider.trackRef}>
        {items.map((item, i) => (
          <div className={"slide" + (isTall(item) ? " tall" : "")} role="group" aria-label={`${i + 1} of ${items.length}`}
            inert={i !== slider.index} key={item.src}>
            <img src={item.src} alt={item.alt} width={item.w} height={item.h} loading={i === start ? "eager" : "lazy"}
              style={{ background: item.bg || "#1a0d11", "--natural": `${item.w}px` }} />
          </div>
        ))}
      </div>
      <div className="box-bottom">
        {many && (
          <>
            <IconButton className="round" name="prev" label="Previous picture" onClick={() => slider.step(-1)} />
            <span className="count" aria-live="polite">{`${slider.index + 1} / ${items.length}`}</span>
            <IconButton className="round" name="next" label="Next picture" onClick={() => slider.step(1)} />
          </>
        )}
      </div>
    </dialog>
  );
}
