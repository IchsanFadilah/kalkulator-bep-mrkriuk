import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Izinkan akses HMR dari device di LAN (dev only)
  allowedDevOrigins: ["192.168.1.15"],
};

export default nextConfig;
