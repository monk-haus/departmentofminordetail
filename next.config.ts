import type { NextConfig } from "next";

const shared: NextConfig = { images: { unoptimized: true } };

const local: NextConfig = {
  ...shared,
  rewrites: async () => [{ source: "/api/approved", destination: "http://localhost:8787/api/approved" }],
};

const published: NextConfig = { ...shared, output: "export" };

const nextConfig = process.env.NODE_ENV === "development" ? local : published;

export default nextConfig;
