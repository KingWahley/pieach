const isProd = process.env.NODE_ENV === 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isProd ? { output: 'export' } : {}),
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pieach.com',
      },
      {
        protocol: 'https',
        hostname: 'lyexdygijcjuteawdvfa.supabase.co',
      },
    ],
  },
};

export default nextConfig;
