import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vercel from './vercel.json' with { type: 'json' }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  preview: {
    // "npm run preview" sends the same security headers as the website, except that it may call the local backend
    headers: Object.fromEntries(
      vercel.headers[0].headers.map(({ key, value }) => [key, value.replace('connect-src', 'connect-src http://localhost:5000 ws://localhost:5000')])
    )
  }
})
