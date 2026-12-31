import { useRef } from "react";
import { useAutoplay, useSlider } from "../lib/hooks";
import Dots from "./Dots";
import { Icon } from "./Icon";
import useLightbox from "./useLightbox";

export default function OfferSlider({ images }) {
  const items = images.map((image, i) => ({ ...image, alt: `Blankart Designs shirt picture ${i + 1} of ${images.length}` }));
  const stop = useRef(() => {});
  const slider = useSlider(items.length, () => stop.current());
  const auto = useAutoplay(8000, () => slider.step(1));
  stop.current = auto.stop;
  const [open, viewer] = useLightbox(items);

  return (
    <div>
      <div className="track frame" role="region" aria-roledescription="carousel" aria-label="Shirt pictures" ref={slider.trackRef} {...auto.area}>
        {items.map((item, i) => (
          <div className="slide" role="group" aria-label={`${i + 1} of ${items.length}`} inert={i !== slider.index} key={item.src}>
            <button type="button" className="zoom" aria-label={`Open ${item.alt} full screen`}
              onClick={(event) => { auto.stop(); open(i, event.currentTarget); }}>
              <img src={item.src} alt={item.alt} width={item.w} height={item.h} loading="lazy" />
            </button>
          </div>
        ))}
      </div>
      <div className="controls">
        <Dots count={items.length} index={slider.index} noun="picture" {...auto.area}
          onPick={(i) => { auto.stop(); slider.go(i); }} />
        {/* outside the hover and focus areas so that Play works right away */}
        <button type="button" className="icon-btn" hidden={auto.reduced} onClick={auto.toggle}
          aria-label={auto.playing ? "Pause slideshow" : "Play slideshow"}>
          <Icon name={auto.playing ? "pause" : "play"} />
        </button>
      </div>
      {viewer}
    </div>
  );
}
