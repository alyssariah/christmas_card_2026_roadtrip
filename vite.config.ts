import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves this at https://<user>.github.io/christmas_card_2026_roadtrip/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/christmas_card_2026_roadtrip/',
})
