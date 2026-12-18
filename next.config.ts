import type { NextConfig } from "next";

// The original guide runs entirely in the browser; this fork exports static files.
const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  agentRules: false,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
