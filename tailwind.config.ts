import type { Config } from 'tailwindcss'

const config: Config = {
 content: [
 './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
 './src/components/**/*.{js,ts,jsx,tsx,mdx}',
 './src/app/**/*.{js,ts,jsx,tsx,mdx}',
 ],
 theme: {
 extend: {
 colors: {
 background: '#0d1117',
 foreground: '#f0f6fc',
 muted: '#8b949e',
 accent: '#4D96FF',
 },
 fontFamily: {
 sans: ['Inter', 'system-ui', 'sans-serif'],
 },
 },
 },
 plugins: [],
}

export default config
