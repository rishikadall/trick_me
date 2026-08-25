import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built app works whether it's hosted at a domain
// root (trickme.yourname.com), a subpath (yourname.com/trickme), or
// embedded via an iframe from Framer. See README for hosting notes.
export default defineConfig({
  base: './',
  plugins: [react()],
})
