import path from 'node:path'
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vitest/config'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

/** GitHub Pages serves 404.html for unknown paths — reuse the SPA shell. */
function spaFallback(): Plugin {
  return {
    name: 'spa-github-pages-fallback',
    closeBundle() {
      const dist = path.resolve(rootDir, 'dist')
      copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
    },
  }
}

/**
 * Link previews do not run JavaScript, so Ask Tomi needs its own HTML.
 * GitHub Pages serves ask-tomi.html at /ask-tomi.
 */
function askTomiHtml(): Plugin {
  return {
    name: 'ask-tomi-html',
    closeBundle() {
      const dist = path.resolve(rootDir, 'dist')
      const html = readFileSync(path.join(dist, 'index.html'), 'utf8')
        .replaceAll('Tomas Babjak, Senior Full-stack Engineer', 'Ask Tomi')
        .replaceAll(
          'Tomas Babjak builds and ships web products end to end with React, Next.js, Go and Node.js.',
          'AI assistant that answers questions about Tomi’s experience.',
        )
        .replaceAll('og-resume.png', 'og-image.png')
        .replace(
          'content="https://tomibabjak.dev/"',
          'content="https://tomibabjak.dev/ask-tomi"',
        )
      writeFileSync(path.join(dist, 'ask-tomi.html'), html)
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), spaFallback(), askTomiHtml()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  server: {
    proxy: {
      // These hosts only allow the live site, so local pages go through Vite.
      '/plane-stats': {
        target: 'https://pi-adsb.tomibabjak.dev',
        changeOrigin: true,
        rewrite: (url) => url.replace('/plane-stats', '/stats'),
      },
      // Set SITE_STATS_URL to use the sample server of site-stats-worker.
      '/site-stats': {
        target:
          process.env.SITE_STATS_URL ??
          'https://homepage-stats.tomibabjak.workers.dev',
        changeOrigin: true,
        rewrite: (url) => url.replace('/site-stats', '/stats'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
    css: true,
  },
})
