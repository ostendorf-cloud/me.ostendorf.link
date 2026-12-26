// SPDX-License-Identifier: Apache-2.0

import { startPage } from '#ui/start-page'
import type { Settings } from '../../../shared/settings'
import { startOptions } from '../../../shared/start'

// Written once at build time: the prerender renders this route into index.html. No server runs.
export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  return startPage(startOptions(useRuntimeConfig(event).public as unknown as Settings, 'privacy'))
})
