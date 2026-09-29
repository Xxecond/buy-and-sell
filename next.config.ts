import type { NextConfig } from "next";
import { hostname } from "os";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "example.com",
      },

      {
        protocol: "https",
        hostname: "waptrick.com",
      },
    ],
  },
  allowedDevOrigins: ["172.20.10.2", "172.20.10.7"],
};

export default nextConfig;
