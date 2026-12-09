/** biome-ignore-all lint/style/noDefaultExport: () */
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Dev-only: allow the ngrok tunnel host to load `/_next/*` resources.
  // Without this, `next dev` answers those requests with 403 "Unauthorized".
  allowedDevOrigins: ['**.ngrok-free.dev'],
  images: {
    // The browser loads images directly from the backend (no reverse proxy),
    // so skip the Next image optimizer's server-side fetch.
    unoptimized: true,
  },
};

export default nextConfig;
