import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

const HEAD = '<!-- page-head -->'
const ROOT = '<div id="root"></div>'
const HOME_ONLY = /\s*<!-- home-only -->[\s\S]*?<!-- \/home-only -->/

const swap = (html, find, put) => {
  if (!html.includes(find)) throw new Error(`prerender: ${find} is missing from index.html`)
  return html.replace(find, () => put)
}

/**
 * After the normal build, writes every page as its own HTML file with its text
 * and head already in it, so nothing needs to run code to read the site. Also
 * writes sitemap.xml. Vercel serves dist/404.html, with a real 404 status, for
 * any address that is not a page.
 */
export const prerender = ({ base }) => ({
  name: 'prerender',
  apply: 'build',
  async closeBundle() {
    const temp = path.resolve('node_modules/.prerender')
    await build({
      configFile: false,
      logLevel: 'warn',
      base,
      plugins: [react()],
      build: { ssr: 'src/entry-server.jsx', outDir: temp, emptyOutDir: true },
    })
    const entry = pathToFileURL(path.join(temp, 'entry-server.js'))
    const { pages, sitemap } = await import(`${entry.href}?t=${Date.now()}`)

    const template = await readFile('dist/index.html', 'utf8')
    for (const { path: route, head, body } of pages()) {
      let html = swap(template, HEAD, head)
      html = swap(html, ROOT, `<div id="root">${body}</div>`)
      if (route !== '/') html = html.replace(HOME_ONLY, '')

      const file = path.join('dist', route === '/' ? 'index.html' : `${route.slice(1)}.html`)
      await mkdir(path.dirname(file), { recursive: true })
      await writeFile(file, html)
    }
    await writeFile('dist/sitemap.xml', sitemap())
    await rm(temp, { recursive: true, force: true })
  },
})
