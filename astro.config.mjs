// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://evansmorgan.com',
  redirects: {
    '/explore': '/',
    '/explore/about': '/about',
    '/manticore': '/',
    '/photoshop-desktop': '/',
    '/photoshop-phone': '/',
  },
});
