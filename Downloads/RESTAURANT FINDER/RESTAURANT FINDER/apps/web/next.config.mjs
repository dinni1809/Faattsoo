import { composePlugins, withNx } from '@nx/next';

const nextConfig = {
  nx: {},
  reactStrictMode: true,
  transpilePackages: ['@faattsoo/domain', '@faattsoo/ui', '@faattsoo/config', '@faattsoo/data-access'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ]
  }
};

export default composePlugins(withNx)(nextConfig);
