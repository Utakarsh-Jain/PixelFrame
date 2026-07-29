import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const proxyOptions = {
  target: process.env.VITE_API_URL || 'http://localhost:5000',
  changeOrigin: true,
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/files': proxyOptions,
      '/upload': proxyOptions,
      '/health': proxyOptions,
      '/api': {
        ...proxyOptions,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/files': proxyOptions,
      '/upload': proxyOptions,
      '/health': proxyOptions,
      '/api': {
        ...proxyOptions,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
