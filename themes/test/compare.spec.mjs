// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from '@playwright/test';

const baseURL = process.env.THEME_REVIEW_BASE_URL ?? 'http://127.0.0.1:4397';
const baseOrigin = new URL(baseURL).origin;
const mutatingRequests = new WeakMap();

const pane = (page, view) => page.frameLocator(`#wd-${view}`);

async function expectPanesReady(page) {
	await expect(page.locator('#wd-stage')).toBeVisible();
	await expect(pane(page, 'day').locator('html')).toHaveAttribute('data-wd-view', 'day');
	await expect(pane(page, 'night').locator('html')).toHaveAttribute('data-wd-view', 'night');
}

async function moveDividerToMidpoint(page) {
	const divider = page.getByRole('slider', { name: 'Day and night split' });
	await divider.press('Home');
	for (let step = 0; step < 5; step++) await divider.press('Shift+ArrowRight');
	await expect(divider).toHaveAttribute('aria-valuenow', '50');
	return divider;
}

function expectNoSubmissions(page) {
	expect(mutatingRequests.get(page) ?? []).toEqual([]);
}

test.beforeEach(async ({ context, page }) => {
	await context.addInitScript(() => localStorage.setItem('wd_consent_marketing', 'denied'));
	const methods = [];
	mutatingRequests.set(page, methods);
	page.on('request', request => {
		if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) {
			methods.push(`${request.method()} ${request.url()}`);
		}
	});
	await context.route('**/*', route => {
		try {
			if (new URL(route.request().url()).origin === baseOrigin) return route.continue();
		} catch {
			return route.abort();
		}
		return route.abort();
	});
});

test('comparison shell starts in daylight and exposes both panes at a keyboard midpoint', async ({ page }) => {
	await page.goto('/');
	await expectPanesReady(page);

	const stage = page.locator('#wd-stage');
	const dayFrame = page.locator('#wd-day');
	const nightFrame = page.locator('#wd-night');
	const divider = page.getByRole('slider', { name: 'Day and night split' });

	await expect(stage).toHaveAttribute('data-position', 'day');
	await expect(divider).toHaveAttribute('aria-valuenow', '100');
	await expect(dayFrame).not.toHaveAttribute('aria-hidden', 'true');
	await expect(nightFrame).toHaveAttribute('aria-hidden', 'true');

	await divider.press('ArrowLeft');
	await expect(divider).toHaveAttribute('aria-valuenow', '98');
	await expect(divider).toHaveAttribute('aria-valuetext', 'Day 98 percent, Night 2 percent');
	await moveDividerToMidpoint(page);
	await expect(stage).toHaveAttribute('data-position', 'split');
	await expect(stage).toHaveCSS('--wd-split', '50%');
	await expect(dayFrame).not.toHaveAttribute('aria-hidden', 'true');
	await expect(nightFrame).not.toHaveAttribute('aria-hidden', 'true');
	await expect(divider).toHaveAttribute('aria-valuetext', 'Day 50 percent, Night 50 percent');

	await divider.press('End');
	await expect(stage).toHaveAttribute('data-position', 'day');
	expectNoSubmissions(page);
});

test('services lead the daylight desktop and mobile navigation', async ({ page }) => {
	await page.goto('/');
	await expectPanesReady(page);

	const day = pane(page, 'day');
	const desktopNav = day.locator('.home-navigation__desktop');
	await expect(desktopNav.locator('button, a').first()).toHaveText('Services');

	const servicesTrigger = desktopNav.getByRole('button', { name: 'Services' });
	await servicesTrigger.press('ArrowDown');
	const desktopPanel = day.locator('#home-navigation-panel');
	const desktopServices = desktopPanel.locator('.home-navigation__group').first();
	await expect(desktopPanel).toBeVisible();
	await expect(desktopServices).toHaveAttribute('aria-label', 'Services');
	await expect(desktopServices.locator('a').first()).toContainText('Managed Infrastructure');
	await page.keyboard.press('Escape');
	await expect(servicesTrigger).toHaveAttribute('aria-expanded', 'false');

	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	const mobileDay = pane(page, 'day');
	const menuButton = mobileDay.getByRole('button', { name: 'Open menu' });
	await menuButton.click();
	const mobilePanel = mobileDay.locator('#home-navigation-panel');
	await expect(mobilePanel).toBeVisible();
	await expect(mobilePanel.locator('.home-navigation__group').first().getByRole('heading')).toHaveText('Services');
	await expect(mobilePanel.locator('.home-navigation__directory-link').first()).toContainText('Managed Infrastructure');
	expectNoSubmissions(page);
});

test('the night navigation keeps its Services menu usable', async ({ page }) => {
	await page.goto('/');
	await expectPanesReady(page);
	const divider = page.getByRole('slider', { name: 'Day and night split' });
	await divider.press('Home');

	const night = pane(page, 'night');
	const servicesTrigger = night.locator('nav.site-nav button[aria-controls="services-menu"]');
	await expect(servicesTrigger).toBeVisible();
	await servicesTrigger.focus();
	await servicesTrigger.press('ArrowDown');
	const servicesMenu = night.locator('#services-menu');
	await expect(servicesMenu).toBeVisible();
	await expect(servicesMenu).toContainText('Linux Workstation Migration');
	expectNoSubmissions(page);
});

test('reduced motion keeps the daylight hero on its static image', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expectPanesReady(page);

	const day = pane(page, 'day');
	await expect(day.getByRole('heading', { level: 1, name: /Developing greatness/i })).toBeVisible();
	await expect(day.locator('.opening__painting img')).toBeVisible();
	await expect(day.locator('.opening__painting canvas')).toBeHidden();
	await expect.poll(() =>
		day.locator('html').evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
	).toBe(true);
	expectNoSubmissions(page);
});

test('news and manifesto retain current copy in both live panes', async ({ page }) => {
	await page.goto('/news');
	await expectPanesReady(page);
	for (const view of ['day', 'night']) {
		const currentPane = pane(page, view);
		await expect(currentPane.getByRole('heading', { level: 1, name: 'News' })).toBeVisible();
		await expect(currentPane.getByRole('heading', { name: /PHP2Shell: critical PHP vulnerabilities, update now/i })).toBeVisible();
		await expect(currentPane.getByText(/CVE-2026-109618/)).toBeVisible();
	}

	await page.goto('/developer-manifesto');
	await expectPanesReady(page);
	for (const view of ['day', 'night']) {
		const currentPane = pane(page, view);
		await expect(currentPane.getByRole('heading', { level: 1, name: /Developer manifesto/i })).toBeVisible();
		await expect(currentPane.getByRole('heading', { name: 'Burnout is not a feature' })).toBeVisible();
		await expect(currentPane.getByRole('heading', { name: 'How we build' })).toBeVisible();
	}
	expectNoSubmissions(page);
});

test('kiosk copy and demo controls are usable without external submissions', async ({ page }) => {
	await page.goto('/totem');
	await expectPanesReady(page);

	const day = pane(page, 'day');
	const night = pane(page, 'night');
	await expect(day.getByRole('heading', { level: 1, name: 'A kiosk for your existing app.' })).toBeVisible();
	await expect(day.getByText(/It boots straight into your app on Linux/)).toBeVisible();
	await expect(day.locator('.readable-hero__actions').getByRole('link', { name: 'Request a demo' }))
		.toHaveAttribute('href', /^mailto:info@webdeploy\.it/);
	await expect(night.getByRole('heading', { level: 1, name: 'A kiosk for your existing app.' })).toBeVisible();

	await day.getByRole('button', { name: 'Windows kiosk' }).click();
	await expect(day.getByRole('status')).toContainText('Working on updates');
	await day.getByRole('button', { name: 'inWD™ Kiosk' }).click();
	await day.getByRole('button', { name: 'Find your way' }).click();
	await expect(day.getByRole('heading', { level: 2, name: 'Find your way' })).toBeVisible();
	expectNoSubmissions(page);
});

test('newsletter falls back to the dark route and its form stays local to the test', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/newsletter');
	await expectPanesReady(page);

	await expect.poll(() => page.locator('#wd-stage').getAttribute('data-position')).toBe('night');
	await expect(new URL(page.url()).pathname).toBe('/newsletter');
	const day = pane(page, 'day');
	const night = pane(page, 'night');
	await expect.poll(() => day.locator('html').evaluate(() => location.pathname)).toBe('/');
	await expect.poll(() => night.locator('html').evaluate(() => location.pathname)).toBe('/newsletter');
	await expect(day.getByRole('heading', { level: 1, name: /Developing greatness/i })).toBeVisible();
	await expect(night.getByRole('heading', { level: 1, name: /Do you dream of netiquette/i })).toBeVisible();

	const form = night.locator('form.newsletter-form');
	await expect(form).toBeVisible();
	await expect(form).toHaveAttribute('action', 'https://newsletter.webdeploy.it/subscription/form');
	const email = form.getByLabel('Email address');
	await email.fill('review@example.com');
	const list = form.locator('input[name="l"]').first();
	await list.check();
	await expect(list).toBeChecked();
	await expect(email).toHaveValue('review@example.com');
	await expect(form.getByRole('button', { name: /Subscribe/ })).toBeVisible();
	await email.fill('');
	expect(await email.evaluate(input => input.validity.valueMissing)).toBe(true);
	expectNoSubmissions(page);
});

test('390px mobile smoke keeps both home panes readable and the services menu reachable', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	await expectPanesReady(page);

	for (const view of ['day', 'night']) {
		const currentPane = pane(page, view);
		await expect(currentPane.locator('h1').first()).toBeVisible();
		const dimensions = await currentPane.locator('html').evaluate(element => ({
			clientWidth: element.clientWidth,
			scrollWidth: element.scrollWidth
		}));
		expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
	}

	const day = pane(page, 'day');
	const menuButton = day.getByRole('button', { name: 'Open menu' });
	await expect(menuButton).toBeVisible();
	await menuButton.click();
	await expect(day.locator('#home-navigation-panel')).toBeVisible();
	await expect(day.locator('#home-navigation-panel .home-navigation__group').first().getByRole('heading'))
		.toHaveText('Services');
	expectNoSubmissions(page);
});

test('the outer kiosk URL includes the campaign share card before either pane runs', async ({ request }) => {
	const response = await request.get('/totem?utm_source=review', { headers: { accept: 'text/html' } });
	expect(response.status()).toBe(200);
	const html = await response.text();
	expect(html).toContain('property="og:title" content="inWD™ Kiosk | A dedicated Linux kiosk for your app - WEBDEPLOY"');
	expect(html).toContain('property="og:image" content="https://webdeploy.it/images/og/totem.jpg"');
	expect(html).toContain('name="twitter:card" content="summary_large_image"');
	expect(html).toContain('rel="canonical" href="https://webdeploy.it/totem"');
});

test('review server excludes comparison pages, individual panes and static resources from indexing', async ({ request }) => {
	for (const query of ['utm_source=review', '__wd_pane=day', '__wd_pane=night']) {
		const response = await request.get('/totem?' + query, { headers: { accept: 'text/html' } });
		expect(response.status()).toBe(200);
		expect(response.headers()['x-robots-tag']).toBe('noindex, follow');
		expect(await response.text()).toContain('rel="canonical" href="https://webdeploy.it/totem"');
	}

	for (const path of ['/', '/index.html', '/robots.txt']) {
		const response = await request.get(path, { headers: { accept: '*/*' } });
		expect(response.headers()['x-robots-tag']).toBe('noindex, follow');
	}
});
