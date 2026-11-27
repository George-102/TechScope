import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://George-102.github.io',
  base: '/TechScope',
  vite: {
    plugins: [tailwindcss()],
  },
});
