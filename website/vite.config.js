import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// Opens the connection to the API while the page's own files are still loading
const preconnectApi = (url) => ({
  name: 'preconnect-api',
  transformIndexHtml: () =>
    /^https?:/.test(url || '')
      ? [{ tag: 'link', attrs: { rel: 'preconnect', href: new URL(url).origin, crossorigin: true }, injectTo: 'head' }]
      : [],
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), preconnectApi(loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL)],
}))
