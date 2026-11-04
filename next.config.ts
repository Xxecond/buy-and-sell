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
        protocol: "http",
        hostname: "buy-and-sell-backend-0mcf.onrender.com",
        port: "5000",
        pathname: "/uploads/**",
      },

      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "5000",
        pathname: "/uploads/**",
      },

      {
        protocol: "http",
        hostname: "10.107.241.131",
        port: "5000",
        pathname: "/uploads/**",
      },

      {
        protocol: "http",
        hostname: "10.107.241.",
        port: "5000",
        pathname: "/uploads/**",
      },

      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/**",
      },

      {
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/**",
      },

      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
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
  allowedDevOrigins: [
    "172.20.10.2",
    "172.20.10.7",
    "10.74.86.131",
    "10.107.241.131",
  ],
  async rewrites() {
    const apiBase = process.env.NEXT_PUBLIC_API_URL?.trim();

    const destination =
      apiBase && !apiBase.startsWith("/")
        ? `${apiBase}/api/:path*`
        : "/api/:path*";

    return [
      {
        source: "/api/:path*",
        destination,
      },
    ];
  },
};

export default nextConfig;
