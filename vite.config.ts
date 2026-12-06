import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Served as a GitHub Pages project site, i.e. /wheel-of-misfortune/.
  base: '/wheel-of-misfortune/',
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    // Node >= 22.4 exposes an experimental (flag-gated) localStorage global that
    // shadows jsdom's Storage; disable it so tests see a working localStorage.
    poolOptions: {
      forks: { execArgv: ['--no-experimental-webstorage'] },
      threads: { execArgv: ['--no-experimental-webstorage'] },
    },
  },
})
