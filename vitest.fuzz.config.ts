import { defineConfig } from 'vitest/config';

// Configuração do fuzz dedicado (A46): só fuzz/, ambiente node (sem
// jsdom), sem setup da suíte comum. Ver .github/workflows/fuzz.yml.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['fuzz/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
