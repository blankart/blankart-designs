# Blankart Designs

The studio's portfolio website. Built with Next.js; every page is made ahead of time from the files in `markdown/`.

## Run it on your computer

You need Node 22.

    npm install
    npm run dev

Then open http://localhost:3000. The first run prepares the web-sized pictures and takes a little longer.

To check the finished version: `npm run build`, then `npm start`.

## Add a picture

1. Put the file (JPG or PNG) in `markdown/Portfolio/<Category>/`.
2. Restart `npm run dev` (or push; the site rebuilds itself).

Pictures appear in file-name order. To change a category's cover, write the file name under `# image` in that folder's `Index.md`.

Keep your original large files. Small web copies are made automatically in `public/generated/` (not saved in git).

## Edit text

| What | File in `markdown/` |
| --- | --- |
| Home headline and line under it | `Heading.md`, `Subheading.md` |
| Services | `Services/<Service name>.md` (the file name is the title) |
| What we offer, Quality, Performance | `Descriptions.md` |
| Home slideshow pictures | `IndexImages.md`, files in `Index Images/` |
| Testimonials intro and quotes | `Testimonials.md`, `Testimonials/*.md` |
| Showcase headline | `Portfolio/Heading.md` |
| Category description | `Portfolio/<Category>/Index.md` |

Keep the `# name` lines as they are and change only the text under them. The copyright year updates each time the site is built.

## New category

Make a folder in `markdown/Portfolio/` with its pictures and an `Index.md`:

    # description

    A sentence about this kind of work.

    # image

    cover-file-name.jpg

It gets a default colour and shows its cover picture. To give it its own colour or hand-picked pictures, edit `lib/art.js`.
