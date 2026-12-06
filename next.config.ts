/** @type {import('next').NextConfig} */
module.exports = {
  images: {
    qualities: [75, 88],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
};
