import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/devices',
        destination: 'https://v0-cctv-compliance-checker.onrender.com/devices',
      },
      {
        source: '/api/check',
        destination: 'https://v0-cctv-compliance-checker.onrender.com/check',
      },
      {
        source: '/api/stats',
        destination: 'https://v0-cctv-compliance-checker.onrender.com/stats',
      },
      {
        source: '/api/scan',
        destination: 'https://v0-cctv-compliance-checker.onrender.com/scan',
      },
    ]
  },
}

export default nextConfig
