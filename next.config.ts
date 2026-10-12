import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/uploads/**",
      },

      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/",
      },
      {
        protocol: "https",
        hostname: "waptrick.com",
      },
      {
        protocol: "https",
        hostname: "example.com",
      },
    ],
  },
  allowedDevOrigins: ["172.20.10.2", "172.20.10.7"],
  async rewrites() {
    return [
      {
        // Proxy all /api requests to the backend defined by NEXT_PUBLIC_API_URL
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
