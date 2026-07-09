import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
  plugins: [
    react(),
    {
      name: 'local-vercel-chat-api',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use('/api/chat', async (req, res) => {
          let rawBody = '';

          req.on('data', (chunk) => {
            rawBody += chunk;
          });

          req.on('end', async () => {
            try {
              const { default: handler } = await server.ssrLoadModule('/api/chat.ts');
              await handler(
                {
                  method: req.method,
                  body: rawBody,
                },
                {
                  status(code: number) {
                    res.statusCode = code;
                    return this;
                  },
                  setHeader(name: string, value: string) {
                    res.setHeader(name, value);
                  },
                  json(body: unknown) {
                    res.end(JSON.stringify(body));
                  },
                },
              );
            } catch (error) {
              server.config.logger.error(`local /api/chat failed: ${String(error)}`);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'local_chat_failed' }));
            }
          });
        });
      },
    },
  ],
  // Relative asset paths so the production build works both when served by an HTTP server
  // and when loaded directly from disk (file://) inside Electron.
  base: './',
  resolve: {
    alias: {
      '@socialmind/shared': path.resolve(__dirname, '../shared/src/index.ts'),
    },
  },
  server: {
    port: 5174,
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  };
});
