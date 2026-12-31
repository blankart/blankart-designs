export const SITE_URL = "https://blankart-designs.vercel.app";
export const HIRE = "mailto:blankartwp@gmail.com?subject=Inquiries:%20Blankart%20Designs";

export const categoryPath = (name) => `/showcase/${encodeURIComponent(name)}`;
export const countLabel = (total) => (total === 1 ? "1 design" : `${total} designs`);
export const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const isTall = (image) => image.h / image.w > 1.8;
