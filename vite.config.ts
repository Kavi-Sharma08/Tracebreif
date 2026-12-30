import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import analyzeHandler from './api/analyze.ts';

function localApiDevPlugin(): Plugin {
  return {
    name: 'tracebrief-local-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL;
      }

      server.middlewares.use('/api/analyze', (req, res) => {
        let rawBody = '';
        req.on('data', (chunk: Buffer) => {
          rawBody += chunk.toString('utf8');
        });
        req.on('end', () => {
          let statusCode = 200;
          const apiRes = {
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            status(code: number) {
              statusCode = code;
              return apiRes;
            },
            json(payload: unknown) {
              res.statusCode = statusCode;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(payload));
            },
          };

          void analyzeHandler(
            {
              method: req.method,
              body: rawBody || undefined,
            },
            apiRes,
          );
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss(), localApiDevPlugin()],
});
