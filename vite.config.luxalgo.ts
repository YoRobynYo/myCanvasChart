import { defineConfig } from 'vite';
import { luxalgoPublicLibraryPlugin } from './server/luxalgo-public-library-plugin.js';

export default defineConfig({
  base: './',
  plugins: [luxalgoPublicLibraryPlugin()],
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
