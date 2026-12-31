import { useCallback } from "react";
import Band from "../../components/Band";
import Seo from "../../components/Seo";
import { words } from "../../components/Text";
import * as content from "../../lib/content";
import { isWide, matches, useAfterFit, useFit } from "../../lib/fit";
import { reducedMotionQuery } from "../../lib/hooks";
import { summary } from "../../lib/summary";

// Stacked bands can hide an earlier one, so keyboard focus scrolls it back into view.
function revealBand(event) {
  const link = event.target.closest(".band");
  if (!link || !link.matches(":focus-visible")) return;
  const item = link.parentElement;
  if (getComputedStyle(item).position !== "sticky") return;
  let top = item.parentElement.getBoundingClientRect().top + window.scrollY;
  for (let before = item.previousElementSibling; before; before = before.previousElementSibling) top += before.offsetHeight;
  window.scrollTo({ top, behavior: "instant" });
}

export default function Showcase({ heading, categories }) {
  const title = useFit({
    max: () => window.innerWidth * (isWide() ? 0.1 : 0.16),
    maxHeight: () => window.innerHeight * 0.7 - 72,
  });

  // Bands slide over one another only if every one of them fits on the screen; otherwise
  // a stuck band would hide its own lower part. Measured again on every resize.
  const stack = useCallback(() => {
    const list = document.querySelector(".bands");
    if (!list) return;
    const fits = isWide() && !matches(reducedMotionQuery) &&
      Array.from(list.children).every((item) => item.offsetHeight <= window.innerHeight);
    list.classList.toggle("stack", fits);
  }, []);
  useAfterFit(stack);

  return (
    <>
      <Seo title="Showcase - Blankart Designs" path="/showcase" description={heading} />
      <div className="hero hero-showcase">
        <div className="wrap">
          <div className="hero-copy">
            <h1 className="hero-title" tabIndex={-1} ref={title}>{words(heading)}</h1>
          </div>
        </div>
      </div>
      <h2 className="bands-title">Project Showcase</h2>
      <ul className="bands" onFocus={revealBand}>
        {categories.map((category, i) => (
          <li key={category.name}><Band category={category} flip={i % 2 === 1} /></li>
        ))}
      </ul>
    </>
  );
}

export function getStaticProps() {
  return {
    props: {
      heading: content.showcaseHeading(),
      categories: content.portfolio().map(summary),
      chrome: content.chrome(),
      ground: "dark",
    },
  };
}
