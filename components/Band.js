import Link from "next/link";
import { bandArt, fieldStyle } from "../lib/art";
import { isWide, useFit } from "../lib/fit";
import { categoryPath, countLabel, isTall, slug } from "../lib/site";
import { keepTogether, words } from "./Text";

// A whole coloured field that links to one category.
export default function Band({ category, flip, next }) {
  const name = useFit({
    max: () => window.innerWidth * (isWide() ? 0.11 : 0.18),
    maxHeight: () => (isWide() ? Math.min(window.innerHeight * 0.4, 380) : 0),
  });
  const Name = next ? "span" : "h3";
  const { cuts, pictures } = bandArt(category);

  return (
    <Link className={"band" + (flip ? " flip" : "")} href={categoryPath(category.name)} style={fieldStyle(category.name)}
      data-slug={slug(category.name)}>
      <span className="band-text">
        {next && <span className="band-label">Next</span>}
        <Name className="band-name" ref={name}>{words(category.name)}</Name>
        {!next && <span className="band-count">{countLabel(category.count)}</span>}
        {!next && <span className="band-desc">{keepTogether(category.description)}</span>}
      </span>
      <span className={`band-art of-${pictures.length}`} aria-hidden="true">
        {pictures.map((picture) => {
          // A very tall web page shows only its top, in a window.
          const tall = isTall(picture);
          return (
            <img key={picture.src} className={cuts ? "cut" : tall ? "print window" : "print"} src={picture.src} alt=""
              width={picture.w} height={picture.h} loading="lazy" style={{ "--ratio": tall ? 1.2 : picture.w / picture.h }} />
          );
        })}
      </span>
    </Link>
  );
}
