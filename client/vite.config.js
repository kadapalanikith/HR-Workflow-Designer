import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      port: 5173,
      // Proxy /api requests to Express backend in development.
      // Not used in production (VITE_API_URL handles that).
      proxy: {
        '/api': {
          target: env.VITE_BACKEND_URL || 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
      },
    },

    build: {
      outDir: 'dist',
      // Produce source maps for easier debugging on deployed builds
      sourcemap: mode !== 'production',
      // Warn when a chunk exceeds 600 kB
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          // Split vendor bundles for better caching
          manualChunks: {
            react: ['react', 'react-dom'],
            reactflow: ['reactflow'],
            zustand: ['zustand'],
          },
        },
      },
    },
  };
});
