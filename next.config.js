/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  turbopack: { root: __dirname },
  // Back and forward return to where you were on the page.
  experimental: { scrollRestoration: true },
};
