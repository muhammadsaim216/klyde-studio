import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://klyde.studio',
  integrations: [
    react({
      experimentalReactChildren: true,
    })
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': './src'
      }
    }
  },
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
});
