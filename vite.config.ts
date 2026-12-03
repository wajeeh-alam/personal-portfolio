import { existsSync } from 'node:fs'
import type { IncomingMessage } from 'node:http'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const readBody = async (req: IncomingMessage) => {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  return Buffer.concat(chunks)
}

/**
 * Serves the Vercel functions in /api during `npm run dev`, so the subscribe flow works locally.
 * In production Vercel runs those files itself and this plugin is not involved.
 */
function localApi(): Plugin {
  return {
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      for (const [key, value] of Object.entries(env)) process.env[key] ??= value

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
        const name = url.pathname.match(/^\/api\/([a-z-]+)\/?$/)?.[1]
        const file = name && resolve('api', `${name}.ts`)
        if (!file || !existsSync(file)) return next()

        try {
          const mod = await server.ssrLoadModule(file) as Record<string, (request: Request) => Promise<Response> | Response>
          const handler = mod[req.method ?? 'GET']
          if (!handler) {
            res.statusCode = 405
            res.end()
            return
          }

          const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req)
          const response = await handler(new Request(url, {
            body,
            headers: req.headers as Record<string, string>,
            method: req.method,
          }))

          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
    name: 'local-vercel-api',
  }
}

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        lifeStory: resolve('life-story/index.html'),
      },
    },
  },
  plugins: [react(), localApi()],
})
