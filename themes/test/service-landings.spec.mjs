// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

for (const { service, subject } of [
	{ service: 'backup', subject: /backup|restore/i },
	{ service: 'linux-workstations', subject: /linux|migration/i }
]) {
	test(`${service} offers a service-specific enquiry without JavaScript in either design`, async ({ page }) => {
		const path = '/services/' + service;
		for (const query of ['', '?__wd_pane=night']) {
			const response = await page.goto(path + query);
			expect(response?.status()).toBe(200);
			await expect(page.locator('main h1')).toBeVisible();
			await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://webdeploy.it' + path);
			const enquiry = page.locator('main a[href^="mailto:"]').first();
			await expect(enquiry).toBeInViewport();
			const url = new URL(await enquiry.getAttribute('href') ?? '');
			expect(url.pathname).toBe('info@webdeploy.it');
			expect(url.searchParams.get('subject')).toMatch(subject);
		}
	});
}
