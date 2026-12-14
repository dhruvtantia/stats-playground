import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Stop `next dev` from generating AGENTS.md (our CLAUDE.md is the rules file).
  agentRules: false,
  experimental: { agentUpgrade: false },
  // .mdx files can be imported (tools/<slug>/explainer.mdx). No .js/.jsx pages exist.
  pageExtensions: ["ts", "tsx", "mdx"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// No remark/rehype plugins: math is written with <MathBlock> and <InlineMath> (see docs/steps/A9.md).
const withMDX = createMDX({});

export default withMDX(nextConfig);
