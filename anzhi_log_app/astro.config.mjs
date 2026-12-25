import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sanity from '@sanity/astro';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const projectId = env.PUBLIC_SANITY_PROJECT_ID || 'efnitubh';
const dataset = env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [sanity({ projectId, dataset, apiVersion: '2026-12-25', useCdn: false, injectTypes: true })],
  vite: {
    server: { fs: { strict: true } },
  },
});
