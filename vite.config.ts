import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'vendor-motion',
              test: /[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-charts',
              test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-zod',
              test: /[\\/]node_modules[\\/]zod[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-csv',
              test: /[\\/]node_modules[\\/]papaparse[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-png',
              test: /[\\/]node_modules[\\/]html-to-image[\\/]/,
              priority: 25,
            },
          ],
        },
      },
    },
  },
});
