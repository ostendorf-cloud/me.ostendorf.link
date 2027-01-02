// SPDX-License-Identifier: Apache-2.0

import { defineConfig, devices } from '@playwright/test'

// The suite runs against a file server that serves the build with the placeholders of the image,
// as the container does: `scripts/site_server.py` reads the settings of the base image
// (STATIC_SERVER_*) and writes the values into the files when it starts. `task check:site-e2e`
// builds the site first.
// Three servers serve the same build. The first one has every setting of a deployment, with a made-up
// operator. The second one has its public address and the repository only. The third one is the first
// one without Cloudflare.
const port = 4273
const barePort = 4274
const directPort = 4275

function server(serverPort: number, variables: Record<string, string>) {
  return {
    command: 'python ../../scripts/site_server.py',
    url: `http://127.0.0.1:${serverPort}/de-DE/vtech`,
    reuseExistingServer: false,
    env: {
      STATIC_SERVER_DIR: '.output/public',
      STATIC_SERVER_MANIFEST: '../../build/site/static-server.yaml',
      STATIC_SERVER_LISTEN_ADDR: `127.0.0.1:${serverPort}`,
      STATIC_SERVER_PUBLIC_URL: `http://127.0.0.1:${serverPort}`,
      STATIC_SERVER_VAR_REPOSITORY_URL: 'https://github.com/example/me.ostendorf.link',
      ...variables,
    },
  }
}

const deployment = {
  STATIC_SERVER_VAR_IMPRINT_URL: 'https://example.com/imprint',
  STATIC_SERVER_VAR_PRIVACY_URL: 'https://example.com/privacy',
  STATIC_SERVER_VAR_PRIVACY_SELF_HOSTING: 'true',
  STATIC_SERVER_VAR_PRIVACY_HETZNER_MAIL: 'true',
  STATIC_SERVER_VAR_OPERATOR_NAME: 'Erika Beispiel',
  STATIC_SERVER_VAR_OPERATOR_STREET: 'Beispielweg 1',
  STATIC_SERVER_VAR_OPERATOR_POSTAL_CODE: '12345',
  STATIC_SERVER_VAR_OPERATOR_CITY: 'Beispielstadt',
  STATIC_SERVER_VAR_OPERATOR_EMAIL: 'erika@example.com',
}

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    server(port, { ...deployment, STATIC_SERVER_VAR_PRIVACY_CLOUDFLARE: 'true' }),
    server(barePort, {}),
    server(directPort, deployment),
  ],
})
