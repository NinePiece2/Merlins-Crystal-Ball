import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    proxyClientMaxBodySize: "100mb",
    agentUpgrade: false,
  },
  agentRules: false,
};

export default nextConfig;
