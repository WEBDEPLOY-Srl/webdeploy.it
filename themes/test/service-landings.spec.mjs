// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

for (const { service, subject } of [
	{ service: 'consulting', subject: /consulting/i },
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
			if (service === 'backup' && !query) {
				await expect(page.locator('.backup-hero-art img')).toHaveAttribute('src', '/design-art/data-archive.webp');
			}
			const enquiry = page.locator('main a[href^="mailto:"]').first();
			await expect(enquiry).toBeInViewport();
			const url = new URL(await enquiry.getAttribute('href') ?? '');
			expect(url.pathname).toBe('info@webdeploy.it');
			expect(url.searchParams.get('subject')).toMatch(subject);
		}
	});
}

test('workday checks sit beside their introduction on desktop and below it on a phone', async ({ page }) => {
	for (const query of ['', '?__wd_pane=night']) {
		await page.goto('/services/linux-workstations' + query);
		const introduction = page.locator('.linux-checks .home-service__copy');
		const inventory = page.locator('.linux-checks .inventory');
		for (const width of [1280, 390]) {
			await page.setViewportSize({ width, height: 900 });
			const text = await introduction.boundingBox();
			const list = await inventory.boundingBox();
			expect(text && list).toBeTruthy();
			if (!text || !list) throw new Error('Checklist section is missing');
			expect(text.width).toBeGreaterThan(250);
			if (width === 1280) {
				expect(Math.abs(text.y - list.y)).toBeLessThan(5);
				expect(list.x).toBeGreaterThanOrEqual(text.x + text.width);
			} else {
				expect(list.y).toBeGreaterThanOrEqual(text.y + text.height);
			}
		}
	}
});

test('Linux section navigation reaches each stage of the pilot without JavaScript', async ({ page }) => {
	for (const query of ['', '?__wd_pane=night']) {
		await page.goto('/services/linux-workstations' + query);
		const navigation = page.getByRole('navigation', { name: 'On this page' });
		for (const id of ['linux-test-machine', 'linux-inventory', 'linux-testing', 'linux-support']) {
			await navigation.locator('a[href="#' + id + '"]').click();
			expect(new URL(page.url()).hash).toBe('#' + id);
			await expect(page.locator('h2#' + id)).toBeInViewport();
		}
		const art = page.locator('img.linux-pilot__illustration');
		await art.scrollIntoViewIfNeeded();
		await expect.poll(() => art.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
	}
});
