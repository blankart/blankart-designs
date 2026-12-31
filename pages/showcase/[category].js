import Link from "next/link";
import Band from "../../components/Band";
import GalleryWall from "../../components/GalleryWall";
import { Icon } from "../../components/Icon";
import Seo from "../../components/Seo";
import Testimonials from "../../components/Testimonials";
import { keepTogether, words } from "../../components/Text";
import { fieldStyle, groundOf } from "../../lib/art";
import * as content from "../../lib/content";
import { isWide, useFit } from "../../lib/fit";
import { categoryPath, countLabel } from "../../lib/site";
import { summary } from "../../lib/summary";

export default function Category({ category, next, testimonials }) {
  const title = useFit({
    max: () => window.innerWidth * (isWide() ? 0.15 : 0.18),
    maxHeight: () => window.innerHeight * 0.6,
  });

  return (
    <>
      <Seo title={`${category.name} - Blankart Designs`} path={categoryPath(category.name)} description={category.description} />
      <div className="hero hero-gallery" style={fieldStyle(category.name)}>
        <div className="wrap">
          <div className="hero-copy">
            <Link className="back" href="/showcase"><Icon name="back" /><span>Showcase</span></Link>
            <h1 className="hero-title" tabIndex={-1} ref={title}>{words(category.name.toUpperCase())}</h1>
            <p className="intro">{keepTogether(category.description)}</p>
            <p className="total">{countLabel(category.images.length)}</p>
          </div>
        </div>
      </div>
      <GalleryWall name={category.name} images={category.images} />
      <div className="next-band"><Band category={next} next /></div>
      <Testimonials {...testimonials} />
    </>
  );
}

export function getStaticPaths() {
  // Plain folder names; Next encodes them for the address.
  return { paths: content.categoryNames().map((category) => ({ params: { category } })), fallback: false };
}

export function getStaticProps({ params }) {
  const names = content.categoryNames();
  const nextName = names[(names.indexOf(params.category) + 1) % names.length];
  return {
    props: {
      category: content.category(params.category),
      next: summary(content.category(nextName)),
      testimonials: content.testimonials(),
      chrome: content.chrome(),
      ground: groundOf(params.category),
    },
  };
}
