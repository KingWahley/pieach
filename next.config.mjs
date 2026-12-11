/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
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
