import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  // Preserve the repository's hand-maintained AGENTS.md during local development.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
