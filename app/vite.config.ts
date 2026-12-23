import { readFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function serveRootLandingHtml(): Plugin {
  return {
    name: 'serve-root-landing-html',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0];
        if (url === '/' || url === '/index.html') {
          const html = readFileSync(resolve(__dirname, 'public/index.html'), 'utf-8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [serveRootLandingHtml(), react()],
  build: {
    rollupOptions: {
      input: {
        studio: resolve(__dirname, 'studio.html'),
      },
    },
  },
});
