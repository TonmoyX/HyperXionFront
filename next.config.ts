import type { NextConfig } from 'next';

const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Browser-side router cache: show admin changes within 30 s even during in-site navigation.
  experimental: {
    staleTimes: { dynamic: 0, static: 30 },
    // Prerender a few pages at a time so the free-tier API and its 5 DB connections keep up.
    staticGenerationMaxConcurrency: 3,
  },
  poweredByHeader: false,
  // Prerendering waits on the API; give a cold backend time instead of failing at 60 s.
  staticPageGenerationTimeout: 180,
  // Lint runs separately (npm run lint); production installs skip ESLint.
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Browser calls to /api/v1 (quiz engine) are proxied to the backend so the site stays same-origin.
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API_INTERNAL_URL}/:path*` }];
  },
};

export default nextConfig;
