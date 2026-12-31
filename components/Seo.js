import Head from "next/head";
import { SITE_URL } from "../lib/site";

export default function Seo({ title, description, path, image = "/generated/og.jpg" }) {
  const url = path === undefined ? null : SITE_URL + path;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Blankart Designs" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:image" content={SITE_URL + image} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  );
}
