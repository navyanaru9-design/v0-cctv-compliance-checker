import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: '/api/:path*',
          destination: 'https://v0-cctv-compliance-checker.onrender.com/:path*',
        },
      ]
    }
  },
}

export default nextConfig
