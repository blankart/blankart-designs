import { Inter, Montserrat } from "next/font/google";
import Head from "next/head";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import "../styles/globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600"], display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["700", "900"], display: "swap" });

export default function App({ Component, pageProps }) {
  const router = useRouter();
  // Next's own error screen has no page content to build the header and footer from.
  if (!pageProps.chrome) return <Component {...pageProps} />;
  // Changes when another page is shown, not when only the address's query or hash does.
  const pageKey = pageProps.category?.name || router.pathname;
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <style jsx global>{`
        :root {
          --font-sans: ${inter.style.fontFamily};
          --font-head: ${montserrat.style.fontFamily};
        }
      `}</style>
      <Layout ground={pageProps.ground} chrome={pageProps.chrome} pageKey={pageKey}>
        {/* a fresh page component for every address, so no slider or viewer carries over */}
        <Component key={pageKey} {...pageProps} />
      </Layout>
    </>
  );
}
