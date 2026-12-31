import Link from "next/link";
import OfferSlider from "../components/OfferSlider";
import Seo from "../components/Seo";
import Testimonials from "../components/Testimonials";
import { keepTogether, words } from "../components/Text";
import { BRA_LIME, coverOf, SERVICE_ART, SHIRT_111, WEBSITE_CATEGORY } from "../lib/art";
import * as content from "../lib/content";
import { isWide, matches, useFit, WIDE } from "../lib/fit";
import { HIRE } from "../lib/site";

// The same rules as the stylesheet: three poster lines on tall tablets and sideways phones too.
const SIDEWAYS = "(orientation: landscape) and (max-height: 480px)";
const TALL_TABLET = "(min-width: 600px) and (max-width: 1023px) and (orientation: portrait)";

const HeroCut = ({ className, picture }) => (
  <img className={className} src={picture.src} alt="" aria-hidden="true" width={picture.w} height={picture.h} />
);

// The headline in three poster lines; it still reads as one sentence.
function Headline({ text }) {
  const ref = useFit({
    units: () => (matches(WIDE) || matches(TALL_TABLET) || matches(SIDEWAYS) ? ".line" : ".u"),
    // On a sideways phone the height sets the size, so that the buttons stay on screen.
    max: () => (matches(SIDEWAYS) ? (window.innerHeight - 200) / 2.64 : 190),
  });
  const all = text.split(" ");
  const lines = [all.slice(0, 2), all.slice(2, 5), all.slice(5)].filter((line) => line.length);
  return (
    <h1 className="hero-title" tabIndex={-1} ref={ref}>
      {lines.map((line, i) => [i ? " " : null, <span className="line" key={i}>{words(line.join(" "))}</span>])}
    </h1>
  );
}

function ServiceArt({ service, website }) {
  const art = SERVICE_ART[service.title];
  if (art?.cut) {
    return <img className="service-art is-cut" src={art.cut.src} alt="" aria-hidden="true" width={art.cut.w} height={art.cut.h} loading="lazy" />;
  }
  if (art?.card && website) {
    return (
      <span className={"service-art is-card " + art.card} aria-hidden="true">
        <img src={website.src} alt="" width={website.w} height={website.h} loading="lazy" />
      </span>
    );
  }
  return <img className="service-art is-icon" src={service.icon} alt="" aria-hidden="true" loading="lazy" />;
}

function Service({ service, website }) {
  const title = useFit({ group: "services", max: () => 112, when: () => !isWide() });
  return (
    <li className="service">
      <img className="service-icon" src={service.icon} alt="" width="88" height="88" loading="lazy" />
      <div className="service-text">
        <h2 ref={title}>{words(service.title)}</h2>
        <p>{keepTogether(service.content)}</p>
      </div>
      <ServiceArt service={service} website={website} />
    </li>
  );
}

function Quality({ title, text }) {
  const heading = useFit({ max: () => 190, group: "qualities" });
  return (
    <div>
      <h3 ref={heading}>{words(title)}</h3>
      <p>{keepTogether(text)}</p>
    </div>
  );
}

export default function Home({ heading, subheading, services, offer, offerImages, website, testimonials }) {
  const [main, ...qualities] = offer;
  const offerTitle = useFit({
    units: () => (isWide() ? ".line" : ".u"),
    max: () => window.innerWidth * (isWide() ? 0.125 : 0.16),
  });

  return (
    <>
      <Seo title="Blankart Designs" path="/" description={main.content} />
      <div className="hero hero-home">
        <Headline text={heading} />
        <div className="hero-foot">
          <p className="sub">{subheading}</p>
          <div className="actions">
            <Link className="cta" href="/showcase">See our work</Link>
            <a className="cta outline" href={HIRE}>HIRE US</a>
          </div>
        </div>
        <div className="hero-art">
          <HeroCut className="hero-bra" picture={BRA_LIME} />
          <HeroCut className="hero-shirt" picture={SHIRT_111} />
        </div>
      </div>
      <ul className="services">
        {services.map((service) => <Service key={service.title} service={service} website={website} />)}
      </ul>
      <section className="offer-band">
        <h2 className="offer-title" ref={offerTitle}><span className="line">{words(main.title)}</span></h2>
        <div className="offer">
          <OfferSlider images={offerImages} />
          <div className="offer-text"><p>{keepTogether(main.content)}</p></div>
        </div>
        <div className="pair">
          {qualities.map((q) => <Quality key={q.title} title={q.title} text={q.content} />)}
        </div>
      </section>
      <Testimonials {...testimonials} />
    </>
  );
}

export function getStaticProps() {
  const web = content.categoryNames().includes(WEBSITE_CATEGORY) ? coverOf(content.category(WEBSITE_CATEGORY)) : null;
  return {
    props: {
      ...content.home(),
      website: web ? { src: web.src, w: web.w, h: web.h } : null,
      testimonials: content.testimonials(),
      chrome: content.chrome(),
      ground: "red",
    },
  };
}
