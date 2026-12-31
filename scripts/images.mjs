// Makes web-sized copies of the original pictures in public/generated/ and writes
// manifest.json with each picture's size, background colour and cover flag.
// Runs before "npm run dev" and "npm run build". Unchanged pictures are skipped.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// One picture at a time with one thread, to stay light on memory.
sharp.concurrency(1);
sharp.cache(false);

const ROOT = path.join(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "generated");
const MANIFEST = path.join(OUT, "manifest.json");
const VERSION = 1; // raise this to rebuild every picture after changing the settings below
const PICTURE = /\.(jpe?g|png|webp|gif|tiff?|avif)$/i;

const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const known = previous.version === VERSION ? previous.files : {};
const files = {};
const written = new Set(["manifest.json"]);
let made = 0;

const fileSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const inRoot = (...parts) => path.join(...parts).split(path.sep).join("/");

async function resize(source, target, max, quality) {
  const input = sharp(path.join(ROOT, source), { limitInputPixels: false });
  const meta = await input.metadata();
  const [w, h] = meta.orientation >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
  // A full-page web design is very tall: size it by width so that it stays readable.
  const box = max >= 1400 && h / w > 2.5 ? { width: 1200 } : { width: max, height: max, fit: "inside" };
  return input
    .rotate() // follow the camera's EXIF rotation
    .resize({ ...box, withoutEnlargement: true })
    .webp({ quality })
    .toFile(path.join(OUT, target));
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return Math.floor(sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2);
};

// The colour around a picture's edge, or null when the edge is too mixed to have one.
async function edgeColour(file) {
  const { data, info } = await sharp(path.join(OUT, file)).removeAlpha().toColourspace("srgb").raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const pixel = (x, y) => {
    const at = (Math.max(0, y) * width + Math.max(0, x)) * channels;
    return [data[at], data[at + 1], data[at + 2]];
  };
  const edge = [];
  for (let x = 0; x < width; x += 3) edge.push(pixel(x, 1), pixel(x, height - 2));
  for (let y = 0; y < height; y += 3) edge.push(pixel(1, y), pixel(width - 2, y));
  const middle = [0, 1, 2].map((c) => median(edge.map((p) => p[c])));
  const near = edge.filter((p) => Math.max(...p.map((v, c) => Math.abs(v - middle[c]))) < 22).length;
  return near / edge.length > 0.75 ? "#" + middle.map((v) => v.toString(16).padStart(2, "0")).join("") : null;
}

async function picture(source, name, { max = 1400, quality = 80, thumb = false } = {}) {
  const stat = fs.statSync(path.join(ROOT, source));
  const stamp = `${stat.size}-${Math.round(stat.mtimeMs)}`;
  const main = `${name}.webp`;
  const small = `${name}-t.webp`;
  const outputs = thumb ? [main, small] : [main];
  outputs.forEach((file) => written.add(file));

  const old = known[source];
  if (old && old.stamp === stamp && old.src === `/generated/${main}` && outputs.every((f) => fs.existsSync(path.join(OUT, f)))) {
    files[source] = old;
    return;
  }

  fs.mkdirSync(path.dirname(path.join(OUT, main)), { recursive: true });
  const { width, height } = await resize(source, main, max, quality);
  const entry = { stamp, src: `/generated/${main}`, w: width, h: height };
  if (thumb) {
    await resize(source, small, 220, 72);
    entry.thumb = `/generated/${small}`;
    entry.bg = await edgeColour(small);
  }
  files[source] = entry;
  made += 1;
}

// The picture shown when a link to the site is shared.
async function shareImage() {
  const file = "og.jpg";
  written.add(file);
  const background = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#d81f26"/><stop offset="1" stop-color="#cc2f63"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>');
  const logo = await sharp(path.join(ROOT, "assets", "Logo-Page.png")).resize({ height: 330 }).png().toBuffer();
  const shirt = await sharp(path.join(ROOT, "public", "cutouts", "cut-t-shirt-designs-11.webp")).resize({ height: 560 }).png().toBuffer();
  await sharp(background)
    .composite([{ input: logo, left: 150, top: 150 }, { input: shirt, left: 560, top: 35 }])
    .jpeg({ quality: 85 })
    .toFile(path.join(OUT, file));
}

fs.mkdirSync(OUT, { recursive: true });

const portfolio = path.join("markdown", "Portfolio");
const categories = fs.readdirSync(path.join(ROOT, portfolio), { withFileTypes: true })
  .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
for (const category of categories) {
  const folder = path.join(portfolio, category);
  for (const file of fs.readdirSync(path.join(ROOT, folder)).filter((f) => PICTURE.test(f)).sort()) {
    await picture(inRoot(folder, file), `portfolio/${fileSlug(category)}/${fileSlug(file)}`, { thumb: true });
  }
}

const homeFolder = inRoot("markdown", "Index Images");
for (const file of fs.readdirSync(path.join(ROOT, homeFolder)).filter((f) => PICTURE.test(f)).sort()) {
  await picture(inRoot(homeFolder, file), `home/${fileSlug(file)}`);
}

await picture("assets/BG.png", "bg", { max: 1920, quality: 90 });
await picture("assets/Logo-Page.png", "logo", { max: 1920, quality: 90 });

// Testimonial avatars, as named in each testimonial's "# image".
const testimonials = path.join("markdown", "Testimonials");
for (const file of fs.readdirSync(path.join(ROOT, testimonials)).filter((f) => f.endsWith(".md")).sort()) {
  const image = read(path.join(testimonials, file)).split(/^# image\s*$/m)[1]?.trim().replace(/^\//, "");
  if (image && !files[`assets/${image}`]) await picture(`assets/${image}`, `avatars/${fileSlug(image)}`, { max: 128, quality: 90 });
}

await shareImage();
fs.writeFileSync(MANIFEST, JSON.stringify({ version: VERSION, files }, null, 1));

// Remove copies of pictures that no longer exist.
for (const file of fs.readdirSync(OUT, { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const full = path.join(file.parentPath, file.name);
  if (!written.has(inRoot(path.relative(OUT, full)))) fs.rmSync(full);
}

console.log(`Pictures: ${Object.keys(files).length} ready, ${made} made now.`);
