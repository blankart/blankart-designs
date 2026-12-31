import { useRef } from "react";
import { useAutoplay, useSlider } from "../lib/hooks";
import Dots from "./Dots";
import { IconButton } from "./Icon";
import { keepTogether } from "./Text";

export default function Testimonials({ text, items }) {
  const stop = useRef(() => {});
  const slider = useSlider(items.length, () => stop.current());
  const auto = useAutoplay(6000, () => slider.step(1));
  stop.current = auto.stop;
  const manual = (action) => () => { auto.stop(); action(); };

  return (
    <section className="testimonials">
      <div className="wrap">
        <div className="testimonials-head">
          <h2>Testimonials</h2>
          <p>{keepTogether(text)}</p>
        </div>
        <div {...auto.area}>
          <div className="track" role="region" aria-roledescription="carousel" aria-label="Testimonials" ref={slider.trackRef}>
            {items.map((item, i) => (
              <div className="quote slide" role="group" aria-label={`${i + 1} of ${items.length}`} inert={i !== slider.index} key={i}>
                <figure>
                  <figcaption>
                    <img src={item.image} alt="" width="44" height="44" loading="lazy" />
                    {item.author}
                  </figcaption>
                  {/* type size follows the length of the quote */}
                  <blockquote style={{ "--root": Math.sqrt(item.message.length).toFixed(2) }}>{keepTogether(item.message)}</blockquote>
                </figure>
              </div>
            ))}
          </div>
          <div className="controls">
            <IconButton className="icon-btn" name="prev" label="Previous testimonial" onClick={manual(() => slider.step(-1))} />
            <Dots count={items.length} index={slider.index} noun="testimonial" onPick={(i) => manual(() => slider.go(i))()} />
            <IconButton className="icon-btn" name="next" label="Next testimonial" onClick={manual(() => slider.step(1))} />
          </div>
        </div>
      </div>
    </section>
  );
}
