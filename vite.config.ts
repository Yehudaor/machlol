import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base מוגדר לשם הריפו כדי ש־GitHub Pages יגיש נכון את הנכסים
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? '/machlol/' : '/',
  server: { port: 5180 },
})
