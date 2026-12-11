// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from '@playwright/test';
import sharp from 'sharp';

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

test('explicit comparison starts with both designs visible and keeps the divider keyboard-operable', async ({ page }) => {
	await page.goto('/?compare=1');
	await expectPanesReady(page);

	const stage = page.locator('#wd-stage');
	const dayFrame = page.locator('#wd-day');
	const nightFrame = page.locator('#wd-night');
	const divider = page.getByRole('slider', { name: 'Day and night split' });

	await expect(page).toHaveURL(/\/\?compare=1$/);
	await expect(stage).toHaveAttribute('data-position', 'split');
	await expect(divider).toHaveAttribute('aria-valuenow', '50');
	await expect(dayFrame).not.toHaveAttribute('aria-hidden', 'true');
	await expect(nightFrame).not.toHaveAttribute('aria-hidden', 'true');

	await divider.press('ArrowLeft');
	await expect(divider).toHaveAttribute('aria-valuenow', '48');
	await expect(divider).toHaveAttribute('aria-valuetext', 'Day 48 percent, Night 52 percent');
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
	await page.goto('/?compare=1');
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
	const summary = desktopPanel.locator('h2 + a');
	await expect(summary).toHaveText('All services summary');
	await expect(summary).toHaveAttribute('href', '/services');
	await expect(summary.locator('img, svg')).toHaveCount(0);
	await expect(summary).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(desktopServices.locator('a').first()).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(servicesTrigger).toHaveAttribute('aria-expanded', 'false');

	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?compare=1');
	await page.getByRole('slider', { name: 'Day and night split' }).press('End');
	const mobileDay = pane(page, 'day');
	const menuButton = mobileDay.getByRole('button', { name: 'Open menu' });
	await menuButton.click();
	const mobilePanel = mobileDay.locator('#home-navigation-panel');
	await expect(mobilePanel).toBeVisible();
	await expect(mobilePanel.locator('.home-navigation__group').first().getByRole('heading')).toHaveText('Services');
	await expect(mobilePanel.locator('.home-navigation__directory-link').first()).toContainText('Managed Infrastructure');
	const mobileSummary = mobilePanel.locator('.home-navigation__group').first().locator('h3 + a');
	await expect(mobileSummary).toHaveText('All services summary');
	await expect(mobileSummary).toHaveAttribute('href', '/services');
	await expect(mobileSummary.locator('img, svg')).toHaveCount(0);
	expectNoSubmissions(page);
});

test('the night navigation keeps its Services menu usable', async ({ page }) => {
	await page.goto('/?compare=1');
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
	await expect(servicesMenu.locator('a').last()).toHaveAttribute('href', '/services');
	await expect(servicesMenu.locator('a').last()).toHaveText('All services summary');
	expectNoSubmissions(page);
});

test('the night mobile navigation puts the services summary last', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?compare=1');
	await expectPanesReady(page);
	await page.getByRole('slider', { name: 'Day and night split' }).press('Home');

	const night = pane(page, 'night');
	const menuButton = night.getByRole('button', { name: 'Open menu' });
	await menuButton.click();
	const mobileMenu = night.locator('#mobile-menu');
	const servicesTrigger = mobileMenu.getByRole('button', { name: 'Services' });
	await servicesTrigger.click();
	const servicesLinks = mobileMenu.locator('#mobile-services-menu a[href]');
	await expect(servicesLinks.last()).toHaveAttribute('href', '/services');
	await expect(servicesLinks.last()).toHaveText('All services summary');
	expectNoSubmissions(page);
});

test('reduced motion keeps the daylight hero on its static image', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/?compare=1');
	await expectPanesReady(page);

	const day = pane(page, 'day');
	await expect(day.getByRole('heading', { level: 1, name: /Developing greatness/i })).toBeVisible();
	const photo = day.locator('.opening__painting img');
	await expect(photo).toBeVisible();
	await expect.poll(() => photo.evaluate(image => image.currentSrc)).toContain('/images/lago-santo-parmense-');
	await expect(day.locator('.opening__painting canvas')).toBeHidden();
	await expect.poll(() =>
		day.locator('html').evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
	).toBe(true);
	expectNoSubmissions(page);
});

test('animated leaves preserve the lake photograph underneath', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const artwork = page.locator('.opening__painting');
	const photo = artwork.locator('img');
	const leaves = artwork.locator('canvas');
	await photo.evaluate(image => image.decode());
	await expect(leaves).toBeHidden();
	const capture = async () => sharp(await artwork.screenshot()).removeAlpha().raw().toBuffer();
	const still = await capture();
	const supported = await page.evaluate(() => {
		const gl = document.createElement('canvas').getContext('webgl2');
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
		return !!gl;
	});
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(photo).toBeVisible();
	if (!supported) {
		await expect(leaves).toBeHidden();
		return;
	}
	await expect(leaves).toBeVisible();
	expect(await leaves.evaluate(canvas => canvas.getContext('webgl2')?.getContextAttributes()?.alpha)).toBe(true);
	const animated = await capture();
	expect(animated.length).toBe(still.length);
	let changed = 0;
	for (let i = 0; i < still.length; i += 3) {
		if (Math.max(...[0, 1, 2].map(c => Math.abs(still[i+c] - animated[i+c]))) > 18) changed++;
	}
	// Only the small leaf silhouettes may cover the underlying photograph.
	expect(changed / (still.length / 3)).toBeLessThan(0.03);
	await expect.poll(async () => !(await capture()).equals(animated)).toBe(true);
});

test('news and manifesto retain current copy in both live panes', async ({ page }) => {
	await page.goto('/news?compare=1');
	await expectPanesReady(page);
	for (const view of ['day', 'night']) {
		const currentPane = pane(page, view);
		await expect(currentPane.getByRole('heading', { level: 1, name: 'News' })).toBeVisible();
		await expect(currentPane.getByRole('heading', { name: /PHP2Shell: critical PHP vulnerabilities, update now/i })).toBeVisible();
		await expect(currentPane.getByText(/CVE-2026-109618/)).toBeVisible();
	}

	await page.goto('/developer-manifesto?compare=1');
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
	await page.goto('/totem?compare=1');
	await expectPanesReady(page);
	await page.getByRole('slider', { name: 'Day and night split' }).press('End');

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
	await page.goto('/newsletter?compare=1');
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
	await page.goto('/?compare=1');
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

	await page.getByRole('slider', { name: 'Day and night split' }).press('End');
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

test('canonical home and night-only newsletter are full indexable documents without JavaScript', async ({ request }) => {
	const home = await request.get('/', { headers: { accept: 'text/html' } });
	expect(home.status()).toBe(200);
	expect(home.headers()['content-type']).toMatch(/^text\/html\b/i);
	expect(home.headers()['x-robots-tag']).toBeUndefined();
	const homeHtml = await home.text();
	expect(homeHtml).toContain('<title>Open source infrastructure, Linux and encrypted backups - WEBDEPLOY</title>');
	expect(homeHtml).toMatch(/<h1\b[^>]*>[\s\S]*?Developing greatness/i);
	expect(homeHtml).toContain('<link rel="canonical" href="https://webdeploy.it/"');
	expect(homeHtml).toMatch(/<meta\s+name="robots"\s+content="index, follow"/i);
	expect(homeHtml).toContain('class="wd-open-comparison"');
	expect(homeHtml).toContain('href="/?compare=1"');
	expect(homeHtml).not.toContain('id="wd-stage"');
	expect(homeHtml).not.toContain('id="wd-day"');
	expect(homeHtml).not.toContain('id="wd-night"');

	const newsletter = await request.get('/newsletter', { headers: { accept: 'text/html' } });
	expect(newsletter.status()).toBe(200);
	expect(newsletter.headers()['content-type']).toMatch(/^text\/html\b/i);
	expect(newsletter.headers()['x-robots-tag']).toBeUndefined();
	const newsletterHtml = await newsletter.text();
	expect(newsletterHtml).toContain('<title>Newsletter signup - WEBDEPLOY</title>');
	expect(newsletterHtml).toMatch(/<h1\b[^>]*>[\s\S]*?Do you dream\s+of netiquette/i);
	expect(newsletterHtml).toContain('<link rel="canonical" href="https://webdeploy.it/newsletter"');
	expect(newsletterHtml).toMatch(/<meta\s+name="robots"\s+content="index, follow"/i);
	expect(newsletterHtml).toContain('class="wd-open-comparison"');
	expect(newsletterHtml).toContain('href="/newsletter?compare=1"');
	expect(newsletterHtml).not.toContain('id="wd-stage"');
	expect(newsletterHtml).not.toContain('id="wd-day"');
	expect(newsletterHtml).not.toContain('id="wd-night"');
});

test('comparison shell and individual panes stay excluded from indexing', async ({ request }) => {
	for (const query of ['compare=1', '__wd_pane=day', '__wd_pane=night']) {
		const response = await request.get('/totem?' + query, { headers: { accept: 'text/html' } });
		expect(response.status()).toBe(200);
		expect(response.headers()['x-robots-tag']).toBe('noindex, follow');
		expect(await response.text()).toContain('rel="canonical" href="https://webdeploy.it/totem"');
	}

	for (const path of ['/newsletter/confirmed', '/early-access/confermato']) {
		const confirmation = await request.get(path, { headers: { accept: 'text/html' } });
		expect(confirmation.status()).toBe(200);
		const confirmationHtml = await confirmation.text();
		expect([
			confirmation.headers()['x-robots-tag'] ?? '',
			confirmationHtml.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1] ?? ''
		].join(' ')).toMatch(/noindex/i);
	}
});

test('visitors can open comparison from the canonical home and preserve mode through navigation and history', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	const entry = page.getByRole('link', { name: 'Compare themes' });
	await expect(entry).toHaveAttribute('href', '/?compare=1');
	await entry.click();
	await expect(page).toHaveURL(/\/\?compare=1$/);
	await expectPanesReady(page);
	await expect(page.locator('#wd-stage')).toHaveAttribute('data-position', 'split');

	const day = pane(page, 'day');
	await page.getByRole('slider', { name: 'Day and night split' }).press('End');
	await expect(day.locator('.wd-open-comparison')).toBeHidden();
	await expect(pane(page, 'night').locator('.wd-open-comparison')).toBeHidden();
	await expect.poll(() => day.locator('html').evaluate(() => location.search)).toContain('__wd_pane=day');
	await expect.poll(() => day.locator('html').evaluate(() => location.search)).not.toContain('compare=');
	await day.locator('.home-navigation__desktop').getByRole('link', { name: 'News', exact: true }).click();
	await expect(page).toHaveURL(/\/news\?compare=1$/);
	await expectPanesReady(page);
	await expect.poll(() => pane(page, 'night').locator('html').evaluate(() => location.search)).not.toContain('compare=');

	await page.reload();
	await expect(page).toHaveURL(/\/news\?compare=1$/);
	await expectPanesReady(page);
	await page.goBack();
	await expect(page).toHaveURL(/\/\?compare=1$/);
	await expectPanesReady(page);
	await page.goBack();
	await expect(page).toHaveURL(/\/$/);
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	await expect(page.getByRole('heading', { level: 1, name: /Developing greatness/i })).toBeVisible();
});

test('nested route comparison has a clean exit back to its canonical document', async ({ page }) => {
	await page.goto('/totem?campaign=review');
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	const entry = page.getByRole('link', { name: 'Compare themes' });
	await expect(entry).toHaveAttribute('href', '/totem?campaign=review&compare=1');
	await entry.click();
	await expect(page).toHaveURL(/\/totem\?campaign=review&compare=1$/);
	await expectPanesReady(page);
	await expect(page.locator('#wd-stage')).toHaveAttribute('data-position', 'split');
	await expect.poll(() => pane(page, 'day').locator('html').evaluate(() => location.search)).toContain('campaign=review');
	await expect.poll(() => pane(page, 'day').locator('html').evaluate(() => location.search)).not.toContain('compare=');

	await page.getByRole('link', { name: 'Exit comparison' }).click();
	await expect(page).toHaveURL(/\/totem\?campaign=review$/);
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	await expect(page.getByRole('heading', { level: 1, name: 'A kiosk for your existing app.' })).toBeVisible();
});

test('the night-only newsletter entry opens comparison and its exit restores the full page', async ({ page }) => {
	await page.goto('/newsletter');
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	const entry = page.getByRole('link', { name: 'Compare themes' });
	await expect(entry).toBeVisible();
	await expect(entry).toHaveAttribute('href', '/newsletter?compare=1');
	await entry.click();
	await expect(page).toHaveURL(/\/newsletter\?compare=1$/);
	await expectPanesReady(page);
	await expect(page.locator('#wd-stage')).toHaveAttribute('data-position', 'night');
	await expect(page.getByRole('slider', { name: 'Day and night split' })).toHaveAttribute('aria-valuenow', '0');

	await page.getByRole('link', { name: 'Exit comparison' }).click();
	await expect(page).toHaveURL(/\/newsletter$/);
	await expect(page.locator('#wd-stage')).toHaveCount(0);
	await expect(page.getByRole('heading', { level: 1, name: /Do you dream of netiquette/i })).toBeVisible();
});
