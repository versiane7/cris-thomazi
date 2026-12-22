import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a pasta-mãe também tem package.json/lockfiles de outros projetos
  turbopack: { root: __dirname },
};

export default nextConfig;
