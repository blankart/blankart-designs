// The part of a category that its band needs, to keep page data small.
import { bandArt } from "./art";

export function summary(category) {
  const art = bandArt(category);
  const used = art.cuts ? [] : category.images.filter((image) => art.pictures.some((p) => p.src === image.src));
  return {
    name: category.name,
    description: category.description,
    count: category.images.length,
    images: used.map(({ src, w, h, file, cover }) => ({ src, w, h, file, cover })),
  };
}
