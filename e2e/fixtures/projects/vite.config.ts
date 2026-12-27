import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { redact } from '@tanstack/redact/vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'
export default defineConfig({
  cacheDir: '../../../node_modules/.vite-e2e-projects',
  publicDir: '../../../public',
  plugins: [tailwindcss(), react(), redact()],
  resolve: {
    alias: [
      {
        find: '../lib/cms.functions',
        replacement: resolve('e2e/fixtures/projects/story-actions.ts'),
      },
      {
        find: '../lib/projects.functions',
        replacement: resolve('e2e/fixtures/projects/actions.ts'),
      },
    ],
  },
  server: { host: '127.0.0.1', fs: { allow: [process.cwd()] } },
})
