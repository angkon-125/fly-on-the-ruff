import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable Turbopack for CesiumJS compatibility
  // Cesium requires webpack for proper static asset handling
  turbopack: {},
  
  // CesiumJS configuration
  transpilePackages: ['cesium', 'resium'],
  
  // Allow Cesium to load its assets
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'credentialless',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
