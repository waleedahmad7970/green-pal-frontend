/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict Mode intentionally double-invokes effects in dev, which races
  // against ScrollTrigger's pin-spacer DOM restructuring and is the
  // well-documented cause of "removeChild ... not a child of this node"
  // errors with GSAP. Turned off for that reason.
  reactStrictMode: false,
  // The License Fee page used to live at /franchise; keep old links working
  async redirects() {
    return [
      { source: "/franchise", destination: "/license-fee", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.postimg.cc",
      },
      {
        protocol: "https",
        hostname: "greenpal-images.s3.eu-north-1.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
