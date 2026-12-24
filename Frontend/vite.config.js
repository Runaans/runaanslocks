import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile, writeFile } from 'node:fs/promises'

/**
 * Vercel serves dist/404.html, with a real 404 status, for any address that is
 * not a page. It is the same app, which shows its own "not found" screen.
 */
const notFoundPage = () => ({
  name: 'not-found-page',
  async closeBundle() {
    const html = await readFile('dist/index.html', 'utf8')
    await writeFile('dist/404.html', html.replace('content="index, follow, max-image-preview:large"', 'content="noindex, follow"'))
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // process.env is not populated from .env files on its own, so load them
  // explicitly. Otherwise VITE_BASE_PATH in .env.local is silently ignored and
  // the app is built against the wrong base path.
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }

  return {
    plugins: [react(), tailwindcss(), notFoundPage()],
    // The site is served from the domain root. Override with VITE_BASE_PATH
    // only when deploying under a sub-path.
    base: env.VITE_BASE_PATH || '/',
    server: {
      // Honour an externally assigned port (CI, containers, preview harnesses)
      port: Number(env.PORT) || 5173,
    },
    build: {
      rollupOptions: {
        output: {
          // Split the heaviest third-party code out of the app chunk so a copy
          // change does not invalidate the whole vendor bundle.
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            carousel: ['react-slick', 'slick-carousel'],
          },
        },
      },
    },
  }
})
