// SPDX-License-Identifier: Apache-2.0

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // The alias of the UI library, which Nuxt sets for the build.
  resolve: { alias: { '#ui': fileURLToPath(new URL('./node_modules/@ostendorf-cloud/ui/app', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
