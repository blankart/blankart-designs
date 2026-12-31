import Link from "next/link";
import { Icon } from "../components/Icon";
import Seo from "../components/Seo";
import { words } from "../components/Text";
import * as content from "../lib/content";
import { isWide, useFit } from "../lib/fit";

export default function NotFound() {
  const title = useFit({ max: () => window.innerWidth * (isWide() ? 0.12 : 0.18) });
  return (
    <>
      <Seo title="Page not found - Blankart Designs" description="This page does not exist." />
      <div className="hero hero-gallery" style={{ "--field": "#2b141a", "--ink": "#ffffff" }}>
        <div className="wrap">
          <div className="hero-copy">
            <Link className="back" href="/showcase"><Icon name="back" /><span>Showcase</span></Link>
            <h1 className="hero-title" tabIndex={-1} ref={title}>{words("PAGE NOT FOUND")}</h1>
            <p className="intro">There is nothing at this address. Have a look at our work instead.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export function getStaticProps() {
  return { props: { chrome: content.chrome(), ground: "dark" } };
}
