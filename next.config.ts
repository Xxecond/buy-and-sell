import type { NextConfig } from "next";

const apiBase = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["172.20.10.2", "172.20.10.7"],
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
        hostname: "172.20.10.2",
        port: "3000",
      },

      {
        protocol: "http",
        hostname: "172.20.10.2",
        port: "5000",
      },
      {
        protocol: "https",
        hostname: "buy-and-sell-backend-0mcf.onrender.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiBase}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
