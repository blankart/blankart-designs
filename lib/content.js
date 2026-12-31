// Reads everything editable from markdown/ at build time. Only used by getStaticProps.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const UPWORK = "https://www.upwork.com/freelancers/~01920e7fc00e054f37";

const read = (...parts) => fs.readFileSync(path.join(/* turbopackIgnore: true */ ROOT, ...parts), "utf8").replace(/\r\n/g, "\n").trim();
const list = (...parts) => fs.readdirSync(path.join(/* turbopackIgnore: true */ ROOT, ...parts)).sort();

// "# name" headings followed by their text.
function sections(...parts) {
  const pieces = read(...parts).split(/^# (.+)$/m);
  const result = {};
  for (let i = 1; i < pieces.length; i += 2) result[pieces[i].trim()] = pieces[i + 1].trim();
  return result;
}

const oneLine = (text) => text.split(/\s+/).join(" ");

let manifest;
function pictureFor(source) {
  // Read once per build; in development, read again so that new pictures show up.
  if (!manifest || process.env.NODE_ENV !== "production") {
    manifest = JSON.parse(read("public", "generated", "manifest.json")).files;
  }
  const entry = manifest[source];
  if (!entry) throw new Error(`No web copy of "${source}". Run: npm run images`);
  const { stamp, ...picture } = entry;
  return picture;
}

export function categoryNames() {
  return list("markdown", "Portfolio").filter((name) =>
    fs.statSync(path.join(/* turbopackIgnore: true */ ROOT, "markdown", "Portfolio", name)).isDirectory());
}

export function category(name) {
  const info = sections("markdown", "Portfolio", name, "Index.md");
  const images = list("markdown", "Portfolio", name)
    .filter((file) => /\.(jpe?g|png|webp|gif|tiff?|avif)$/i.test(file))
    .map((file) => ({ ...pictureFor(`markdown/Portfolio/${name}/${file}`), file, cover: file === info.image }));
  return { name, description: oneLine(info.description || ""), images };
}

export const portfolio = () => categoryNames().map(category);

export function chrome() {
  return {
    logo: pictureFor("assets/Logo-Page.png").src,
    footer: `Copyright © ${new Date().getFullYear()} Blankart Designs. All Rights Reserved.`,
    upwork: UPWORK,
  };
}

export function testimonials() {
  return {
    text: oneLine(read("markdown", "Testimonials.md")),
    items: list("markdown", "Testimonials").filter((file) => file.endsWith(".md")).map((file) => {
      const { author, message, image } = sections("markdown", "Testimonials", file);
      return { author, message: oneLine(message), image: pictureFor(`assets/${image.replace(/^\//, "")}`).src };
    }),
  };
}

export function home() {
  const offer = sections("markdown", "Descriptions.md");
  return {
    heading: oneLine(read("markdown", "Heading.md")),
    subheading: oneLine(read("markdown", "Subheading.md")),
    services: list("markdown", "Services").filter((file) => file.endsWith(".md")).map((file) => {
      const { content, image } = sections("markdown", "Services", file);
      return { title: file.replace(/\.md$/, ""), content: oneLine(content), icon: encodeURI(image) };
    }),
    offer: [1, 2, 3].map((i) => ({ title: offer[`heading${i}`], content: oneLine(offer[`content${i}`]) })),
    offerImages: Object.values(sections("markdown", "IndexImages.md"))
      .map((file) => pictureFor(`markdown/Index Images/${file.replace(/^\//, "")}`)),
  };
}

export const showcaseHeading = () => oneLine(read("markdown", "Portfolio", "Heading.md"));
