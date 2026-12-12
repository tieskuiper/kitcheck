import { defineConfig } from 'vitest/config'

// Unit tests for the pure modules in src/lib. Node by default; a test file that needs
// the DOM (the GPX parser uses DOMParser) opts in with a `@vitest-environment happy-dom` comment.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
