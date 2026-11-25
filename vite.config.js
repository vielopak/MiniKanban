import { defineConfig } from 'vite';

export default defineConfig({
  envDir: process.env.MINIKANBAN_TEST_ENV_DIR || process.cwd(),
});
