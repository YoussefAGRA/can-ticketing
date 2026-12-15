import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // les appels /api vont au serveur PHP : php -S 127.0.0.1:8000 api/v1/index.php (depuis la racine du projet)
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
