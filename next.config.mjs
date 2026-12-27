/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;