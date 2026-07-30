const isGitHubPages = process.env.GITHUB_PAGES === "true";

/** @type {import("next").NextConfig} */
const nextConfig = {
  output: isGitHubPages ? "export" : undefined,
  images: {
    unoptimized: isGitHubPages,
  },
};

export default nextConfig;
