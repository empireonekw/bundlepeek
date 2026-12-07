import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In dev, forward /api to Express so cookies are same-origin
    proxy: { '/api': 'http://localhost:5050' },
  },
});
