/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://lifestream-backend-he53.onrender.com/api/:path*',
      },
      {
        source: '/health',
        destination: 'https://lifestream-backend-he53.onrender.com/health',
      },
    ];
  },
};

module.exports = nextConfig;