import { wgslTurbopackRule } from '@vgpu/wgsl/next';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  turbopack: {
    rules: { '*.wgsl': wgslTurbopackRule({ minify: true }) },
  },
  // Project pages embed screenshots straight from each repo's README.
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'raw.githubusercontent.com', pathname: '/Chinteyley/**' }],
  },
  async redirects() {
    return [
      {
        source: '/',
        has: [{ type: 'host', value: 'www.ctey.dev' }],
        destination: 'https://ctey.dev/',
        statusCode: 301,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.ctey.dev' }],
        destination: 'https://ctey.dev/:path*',
        statusCode: 301,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default withMDX(config);
