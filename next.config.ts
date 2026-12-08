import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  poweredByHeader: false,
};

// Gives `next dev` the same D1/R2 bindings the Worker gets in production.
initOpenNextCloudflareForDev({ configPath: "./freebuff.wrangler.jsonc" });

export default nextConfig;
