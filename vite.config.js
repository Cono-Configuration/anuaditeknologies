import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

function prerenderCleanUrlsPreview() {
  return {
    name: 'prerender-clean-urls-preview',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0]
        if (rawUrl.startsWith('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
          return next()
        }
        if (rawUrl === '/' || path.extname(rawUrl)) return next()
        const clean = rawUrl.replace(/^\/+|\/+$/g, '')
        const distDir = path.resolve(process.cwd(), 'dist')
        const flatFile = path.join(distDir, `${clean}.html`)
        const indexFile = path.join(distDir, clean, 'index.html')
        const hit = fs.existsSync(flatFile) ? flatFile : fs.existsSync(indexFile) ? indexFile : null
        if (hit) {
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(fs.readFileSync(hit, 'utf-8'))
          return
        }
        next()
      })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), prerenderCleanUrlsPreview()],
  build: isSsrBuild
    ? {}
    : {
        manifest: true,
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/three') || id.includes('node_modules\\three')) {
                return 'three-vendor'
              }
            },
          },
        },
      },
}))
