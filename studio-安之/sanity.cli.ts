import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  // The Studio editor manages a few contenteditable DOM nodes directly.
  // Keeping Strict Mode off in local dev avoids duplicate development-only
  // mount/unmount passes while editing Portable Text.
  reactStrictMode: false,
  api: {
    projectId: 'efnitubh',
    dataset: 'production'
  },
  typegen: {
    path: '../anzhi_log_app/src/**/*.{ts,tsx,js,jsx}',
    schema: './work/schema.json',
    generates: './work/sanity.types.ts',
  },
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
