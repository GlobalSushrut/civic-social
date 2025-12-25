// Next.js PWA config (Option A web-only start)
import withPWA from 'next-pwa';

const withPWAFn = withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
});

export default withPWAFn({
  experimental: {
    optimizePackageImports: ['react', 'react-dom']
  },
  reactStrictMode: true,
});
