import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En développement (npm run dev), Vite sert le site sur le port 5173
// et transmet les appels /api au serveur Express sur le port 3000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
});
