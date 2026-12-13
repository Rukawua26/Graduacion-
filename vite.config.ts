import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { createApi } from './server/app.js';

// Monta la API (Express) dentro del servidor de desarrollo de Vite.
// Asi `npm run dev` levanta pagina + API en el mismo proceso.
function invitationApi(): Plugin {
  return {
    name: 'invitation-api-dev',
    configureServer(server) {
      server.middlewares.use(createApi());
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), invitationApi()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
