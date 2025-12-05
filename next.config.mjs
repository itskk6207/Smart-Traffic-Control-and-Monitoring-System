/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  allowedDevOrigins: ["192.168.3.183"],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
