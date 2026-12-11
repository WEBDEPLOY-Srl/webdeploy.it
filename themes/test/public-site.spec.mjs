// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import {expect, test} from '@playwright/test';

test('the public site serves one indexable design and the original WD icon', async ({page, request}) => {
	for (const path of ['/', '/?compare=1', '/?__wd_pane=night', '/services', '/newsletter', '/security']) {
		await page.goto(path);
		await expect(page).toHaveTitle(/^WEBDEPLOY - /);
		await expect(page.locator('h1')).toBeVisible();
		await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light');
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://webdeploy.it' + path.split('?')[0]);
		await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /\/favicon\.png$/);
		await expect(page.locator('#wd-stage, wd-live-divider, #wd-night')).toHaveCount(0);
	}
	expect((await request.get('/favicon.png')).status()).toBe(200);
	expect((await request.get('/always-compare.js')).status()).toBe(404);
});
