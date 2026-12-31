import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: {
    alias: [{ find: /^@\//, replacement: fileURLToPath(new URL('./', import.meta.url)) }],
  },
  test: {
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', '.next/**', '.claude/**'],
    environment: 'node',
    testTimeout: 30_000, // a guard against a hung test, not a statistical threshold; some tests make a million assertions (D124)
  },
})
