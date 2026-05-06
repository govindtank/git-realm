import type { NextConfig } from 'next'

const config: NextConfig = {
 images: {
 remotePatterns: [
 { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
 ],
 },
 experimental: {
 ppr: true,
 },
}

export default config
