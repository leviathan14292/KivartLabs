/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The previous site linked its shipping policy at /pages/shipping-policy; keep that address working.
  async redirects() {
    return [{ source: "/pages/shipping-policy", destination: "/policies/shipping-policy", permanent: true }];
  },
};

module.exports = nextConfig;
