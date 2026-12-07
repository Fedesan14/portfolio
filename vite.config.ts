import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import { remarkArticleHeadings } from './scripts/remark-article-headings';

export default defineConfig({
  plugins: [
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkArticleHeadings] }) },
    react({
      babel: {
        plugins: [['babel-plugin-styled-components', { ssr: true, displayName: true, pure: true }]],
      },
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 300,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (/[/\\](framer-motion|motion|motion-dom|motion-utils)[/\\]/.test(id)) return 'motion';
          if (/[/\\](react-dom|scheduler)[/\\]/.test(id)) return 'react-dom';
          if (/[/\\](styled-components|stylis)[/\\]/.test(id)) return 'styles';
          if (/[/\\](i18next|react-i18next)[/\\]/.test(id)) return 'i18n';
        },
      },
    },
  },
  ssr: { noExternal: ['react-i18next', 'i18next', 'styled-components', 'motion', 'lucide-react'] },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
