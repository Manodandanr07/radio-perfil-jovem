import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Dois sites separados no build:
//   vite build --mode publico  -> dist/publico  (app do ouvinte, sem nenhum código do estúdio)
//   vite build --mode estudio  -> dist/estudio  (site fechado da equipe)
// Em desenvolvimento (npm run dev) os dois rodam juntos:
//   http://localhost:5173/publico/   e   http://localhost:5173/estudio/
// Em desenvolvimento, /publico/qualquer-rota e /estudio/qualquer-rota abrem o index.html certo.
const rotasSpa = (): Plugin => ({
  name: 'rotas-spa',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const m = /^\/(publico|estudio)(\/[^.?]*)?(\?.*)?$/.exec(req.url ?? '')
      if (m && req.headers.accept?.includes('text/html')) req.url = `/${m[1]}/index.html`
      next()
    })
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html, ctx) {
      const app = /^\/(publico|estudio)\//.exec(ctx.path)?.[1]
      return app && ctx.server ? html.replace('src="./main.tsx"', `src="/${app}/main.tsx"`) : html
    },
  },
})

export default defineConfig(({ mode }) => {
  const app = mode === 'publico' || mode === 'estudio' ? mode : null
  return {
    plugins: [react(), rotasSpa()],
    root: app ? resolve(__dirname, 'src', app) : resolve(__dirname, 'src'),
    envDir: __dirname,
    publicDir: resolve(__dirname, 'public', app ?? 'publico'),
    build: {
      outDir: resolve(__dirname, 'dist', app ?? 'publico'),
      emptyOutDir: true,
      chunkSizeWarningLimit: 900,
      // Separa bibliotecas grandes: o navegador guarda em cache e só baixa de novo quando mudam.
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) return 'firebase'
            if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
          },
        },
      },
    },
    server: { port: 5173, open: '/publico/' },
  }
})
