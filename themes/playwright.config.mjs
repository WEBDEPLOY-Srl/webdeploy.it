// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const themeRoot = path.dirname(fileURLToPath(import.meta.url));
const baseURL = process.env.THEME_REVIEW_BASE_URL ?? 'http://127.0.0.1:4397';
const useLocalPreview = !process.env.THEME_REVIEW_BASE_URL;

export default defineConfig({
	testDir: path.join(themeRoot, 'test'),
	testMatch: '**/public-site.spec.mjs',
	fullyParallel: false,
	workers: 1,
	retries: 0,
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	expect: { timeout: 8_000 },
	use: {
		baseURL,
		trace: 'retain-on-failure',
		serviceWorkers: 'block'
	},
	projects: [
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-dev-shm-usage'] } }
		}
	],
	webServer: useLocalPreview
		? {
				command: 'PORT=4397 node ../src/build-tools/serve.mjs public-site',
				cwd: themeRoot,
				url: 'http://127.0.0.1:4397/',
				reuseExistingServer: !process.env.CI,
				timeout: 60_000
			}
		: undefined
});
