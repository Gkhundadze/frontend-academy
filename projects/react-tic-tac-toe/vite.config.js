import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the production build (dist/) works from any
  // sub-folder — e.g. GitHub Pages at /frontend-academy/projects/...
  base: './',
});
