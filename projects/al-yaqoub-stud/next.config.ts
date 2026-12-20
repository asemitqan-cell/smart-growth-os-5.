import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true';
const repositoryBasePath = '/smart-growth-os-5.';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  ...(isGitHubPages
    ? { basePath: repositoryBasePath, assetPrefix: repositoryBasePath }
    : {}),
};

export default nextConfig;
