// The hand-picked look of each category. A category that is not listed here
// gets the default colours and its cover picture (from Index.md) as a print.

// One flat field colour and its ink, used by the bands, gallery openings and "Next" links.
const FIELDS = {
  Apparel: ["#d81f26", "#ffffff"],
  "Blanket Designs": ["#12305c", "#ffffff"],
  Logo: ["#ffffff", "#0e0e0e"],
  "Phone Case": ["#8a0f7d", "#ffffff"],
  "Posters and Banners": ["#2f7d12", "#ffffff"],
  "Social Media Marketing Designs": ["#ffc400", "#0e0e0e"],
  "Sports Wear": ["#b6ff00", "#0e0e0e"],
  "T-Shirt Designs": ["#0e0e0e", "#ffffff"],
  "Web UI UX Designs": ["#2b141a", "#ffffff"],
};
const DEFAULT_FIELD = ["#2b141a", "#ffffff"];

export const inkOf = (name) => (FIELDS[name] || DEFAULT_FIELD)[1];
export const fieldStyle = (name) => {
  const [field, ink] = FIELDS[name] || DEFAULT_FIELD;
  return { "--field": field, "--ink": ink };
};

// What the header sits on at the top of a category page. The logo is white.
export const groundOf = (name) => (name === "Apparel" ? "red" : inkOf(name) === "#ffffff" ? "dark" : "light");

const cut = (name, w, h) => ({ src: `/cutouts/${name}.webp`, w, h });
export const SHIRT_111 = cut("cut-t-shirt-designs-11", 777, 756);
export const BRA_LIME = cut("cut-sports-wear-3", 795, 831);
export const FOOTER_SHIRT = cut("cut-apparel-9", 539, 552);

const CUTS = {
  Apparel: [cut("cut-apparel-6", 539, 552), cut("cut-apparel-11", 539, 552), cut("cut-apparel-12", 539, 552)],
  "Sports Wear": [cut("cut-sports-wear-1", 795, 831), cut("cut-sports-wear-2", 795, 831), BRA_LIME],
  "T-Shirt Designs": [SHIRT_111],
};

// Pictures from the category's own folder, left to right.
const PRINTS = {
  "Blanket Designs": ["Mockup2.jpg", "FLAMINGO_1_Mockup.jpg", "Mockup1.jpg"],
  Logo: ["080315(3).jpg", "080615(logo design).jpg", "082215(logo draft).jpg"],
  "Phone Case": ["1.jpg"],
  "Posters and Banners": ["Banner5 (portrait).jpg", "Banner6 (portrait).jpg", "070315.jpg"],
  "Social Media Marketing Designs": [
    "4 Pillars of Branding.png", "Best Decisions In Your 20s.png", "3 Basic Money SKills You Need To Master.png",
  ],
  "Web UI UX Designs": ["Landing Page UI.jpg"],
};

export const coverOf = (category) => category.images.find((image) => image.cover) || category.images[0];

// The pictures of a category's band: { cuts: true } for transparent cut-outs.
export function bandArt(category) {
  if (CUTS[category.name]) return { cuts: true, pictures: CUTS[category.name] };
  const picked = (PRINTS[category.name] || [])
    .map((file) => category.images.find((image) => image.file === file))
    .filter(Boolean);
  const pictures = picked.length ? picked : [coverOf(category)].filter(Boolean);
  return { cuts: false, pictures: pictures.map(({ src, w, h }) => ({ src, w, h })) };
}

// The picture beside each home service, chosen to match its wording. A service that
// is not listed (such as Node Development) gets its own icon, enlarged.
export const SERVICE_ART = {
  "React Development": { card: "top" }, // the website's opening screen
  "T-Shirt Designs": { cut: SHIRT_111 },
  "UX Design": { card: "design" }, // the website's "what are we capable of" section
};
export const WEBSITE_CATEGORY = "Web UI UX Designs";
