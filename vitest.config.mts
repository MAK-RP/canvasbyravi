import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@payload-config': path.resolve(import.meta.dirname, 'src/payload.config.ts'),
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  test: { include: ['tests/**/*.test.ts'], fileParallelism: false, hookTimeout: 60_000, testTimeout: 30_000 },
})
