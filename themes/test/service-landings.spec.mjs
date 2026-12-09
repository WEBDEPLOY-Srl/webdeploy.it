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
		await expect(page.locator('main .ws-demo, main ol')).toHaveCount(0);
		const art = page.locator('img.linux-tux');
		await expect(art).toHaveAttribute('alt', 'Tux');
		if (!query) await expect(art).toHaveAttribute('src', '/design-art/linux.webp');
		await expect(page.locator('ul.linux-steps')).toBeVisible();
		expect(await page.locator('.linux-steps li').first().evaluate((item) => getComputedStyle(item, '::before').content)).not.toMatch(/counter|\d/);
		await art.scrollIntoViewIfNeeded();
		await expect.poll(() => art.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
	}
});

test('services summary links to each offering without JavaScript in either theme', async ({ page }) => {
	for (const query of ['', '?__wd_pane=night']) {
		const response = await page.goto('/services' + query);
		expect(response?.status()).toBe(200);
		await expect(page.locator('main h1')).toBeVisible();
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://webdeploy.it/services');
		for (const href of ['/services/linux-workstations', '/services/backup', '/services/consulting', '/totem', 'https://inwd.org']) {
			await expect(page.locator('main a[href="' + href + '"]').first()).toBeVisible();
		}
		await expect(page.locator('main .ws-demo, main ol')).toHaveCount(0);
	}
});

test('Linux pilot and workday sections display responsive photographs without JavaScript', async ({ page }) => {
	for (const query of ['', '?__wd_pane=night']) {
		await page.goto('/services/linux-workstations' + query);
		for (const section of ['.linux-pilot', '.linux-checks']) {
			const photo = page.locator(section + ' .linux-section-photo img');
			await photo.scrollIntoViewIfNeeded();
			await expect(photo).toBeVisible();
			await expect(photo).toHaveAttribute('srcset', /480w,/);
			await expect.poll(() => photo.evaluate(image => image.naturalWidth)).toBeGreaterThan(128);
			await expect(photo).not.toHaveCSS('image-rendering', 'pixelated');
		}
	}
});

test('Linux section titles fit on one line without horizontal clipping', async ({ page }) => {
	for (const query of ['', '?__wd_pane=night']) {
		await page.goto('/services/linux-workstations' + query);
		await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded');
		for (const width of [320, 1024]) {
			await page.setViewportSize({ width, height: 844 });
			const headings = page.locator('main section h2[id]');
			await expect(headings).toHaveCount(5);
			for (const heading of await headings.all()) {
				const fits = await heading.evaluate(element => {
					const range = document.createRange();
					range.selectNodeContents(element);
					const lines = [...range.getClientRects()].filter(rect => rect.width > 0);
					return new Set(lines.map(rect => Math.round(rect.top))).size === 1
						&& element.scrollWidth <= element.clientWidth + 1;
				});
				expect(fits, await heading.innerText()).toBe(true);
			}
		}
	}
});
