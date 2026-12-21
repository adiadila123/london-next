import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // The scroll engines take over the DOM once, after hydration. Strict
    // mode's double-mounted effects would start them twice in development.
    reactStrictMode: false,
};

export default nextConfig;
