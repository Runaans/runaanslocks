import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { prerender } from './prerender.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // process.env is not populated from .env files on its own, so load them
  // explicitly. Otherwise VITE_BASE_PATH in .env.local is silently ignored and
  // the app is built against the wrong base path.
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }

  // The site is served from the domain root. Override with VITE_BASE_PATH
  // only when deploying under a sub-path.
  const base = env.VITE_BASE_PATH || '/'

  return {
    plugins: [react(), tailwindcss(), prerender({ base })],
    base,
    server: {
      // Honour an externally assigned port (CI, containers, preview harnesses)
      port: Number(env.PORT) || 5173,
    },
    build: {
      rolldownOptions: {
        output: {
          // Split the heaviest third-party code out of the app chunk so a copy
          // change does not invalidate the whole vendor bundle.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
              { name: 'carousel', test: /node_modules[\\/](react-slick|slick-carousel)[\\/]/ },
            ],
          },
        },
      },
    },
  }
})
