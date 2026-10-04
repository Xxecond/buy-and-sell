import type { NextConfig } from "next";
import { hostname } from "os";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "loacalhost",
        port: "5000",
        pathname: "/uploads/**",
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
};

export default nextConfig;
