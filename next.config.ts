import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { MAKER } from "./lib/site";

const nextConfig: NextConfig = {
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
  // About, Projects and the resume moved to the personal site (M3, D109): permanent (308) redirects, so old links
  // and search results follow them there.
  async redirects() {
    return [
      { source: "/about", destination: `${MAKER.url}/`, permanent: true },
      { source: "/projects", destination: `${MAKER.url}/#projects`, permanent: true },
      { source: "/resume.pdf", destination: `${MAKER.url}/resume.pdf`, permanent: true },
    ];
  },
};

// No remark/rehype plugins: math is written with <MathBlock> and <InlineMath> (see docs/steps/A9.md).
const withMDX = createMDX({});

export default withMDX(nextConfig);
