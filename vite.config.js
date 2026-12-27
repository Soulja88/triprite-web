import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `npm run build` makes the real site. `npm run build:local` makes a copy that opens by double-clicking index.html
// (relative links, hash-style page addresses, and a plain script instead of a module, which browsers refuse on file://).
const local = process.env.LOCAL === '1'

function fileFriendlyHtml() {
  return {
    name: 'file-friendly-html',
    enforce: 'post',
    transformIndexHtml(html) {
      let src = ''
      html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>\s*/g, (_, s) => { src = s; return '' })
      html = html.replace(/\s+crossorigin(="[^"]*")?/g, '')
      return html.replace('</body>', `<script defer src="${src}"></script>\n</body>`)
    },
  }
}

export default defineConfig({
  base: local ? './' : '/',
  define: { __LOCAL__: JSON.stringify(local) },
  plugins: [react(), local && fileFriendlyHtml()].filter(Boolean),
  build: {
    target: 'es2020',
    outDir: local ? 'dist-local' : 'dist',
    rollupOptions: local ? { output: { format: 'iife', inlineDynamicImports: true } } : {},
  },
})
