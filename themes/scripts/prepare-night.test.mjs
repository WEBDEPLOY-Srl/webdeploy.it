import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const themesDirectory = fileURLToPath(new URL('..', import.meta.url));
const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
const outputDirectory = join(themesDirectory, 'night-site');

function filesBelow(directory) {
	return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const path = join(directory, entry.name);
		return entry.isDirectory() ? filesBelow(path) : [path];
	});
}

test('prepares a dark snapshot from the current vanilla build with resolvable assets', () => {
	const result = spawnSync(process.execPath, [join(themesDirectory, 'scripts/prepare-night.mjs')], {
		cwd: repositoryRoot,
		encoding: 'utf8'
	});
	assert.equal(result.status, 0, result.stderr || result.error?.message || result.stdout);

	const home = readFileSync(join(outputDirectory, 'index.html'), 'utf8');
	assert.match(home, /name="theme-color" content="#050a10"/);
	assert.match(home, /name="color-scheme" content="dark"/);
	assert.match(home, /data-tools-directory/);
	const toolCounts = [...home.matchAll(/data-tool-count="(\d+)"/g)].map((match) => Number(match[1]));
	assert.equal(toolCounts.reduce((sum, count) => sum + count, 0), 51);

	const base = home.match(/href="(\/assets\/build\/[a-f0-9]{16})\//)?.[1];
	assert.ok(base, 'home page should link to the build hash produced for this source snapshot');
	const directoryScript = home.match(/src="(\/assets\/build\/[^"]*\/js\/home-directory-start\.[a-f0-9]+\.mjs)"/)?.[1];
	assert.ok(directoryScript, 'home page should load the tool-directory enhancement');
	assert.ok(existsSync(join(outputDirectory, directoryScript.slice(1))));

	const totem = readFileSync(join(outputDirectory, 'totem.html'), 'utf8');
	assert.match(totem, /kiosk-landing\.css/);
	assert.match(totem, /kiosk-switch\.[a-f0-9]+\.css/);
	assert.match(totem, /A dedicated Linux kiosk for your app/);
	const switchPath = totem.match(/href="(\/assets\/build\/[^"]+\/css\/kiosk-switch\.[a-f0-9]+\.css)"/)?.[1];
	assert.ok(switchPath);
	assert.ok(existsSync(join(outputDirectory, switchPath.slice(1))));

	const manifesto = readFileSync(join(outputDirectory, 'developer-manifesto.html'), 'utf8');
	assert.match(manifesto, /Why WEBDEPLOY builds with open source/);

	const htmlPages = filesBelow(outputDirectory).filter((path) => path.endsWith('.html'));
	assert.ok(htmlPages.length >= 15);
	const sprites = new Set();
	for (const path of htmlPages) {
		const html = readFileSync(path, 'utf8');
		assert.match(html, /href="\/paragraphs\.css"/);
		assert.match(html, /href="\/dark-pixel-art\.css"/);
		for (const [img] of html.matchAll(/<img\b[^>]*>/gi)) {
			const src = img.match(/\ssrc="([^"]+)"/)?.[1] ?? '';
			if (img.includes('site-logo__image')) {
				assert.match(src, /^\/assets\/media\/webdeploy-icon-96\.[a-f0-9]+\.png$/);
			} else if (/\b(?:article-image|news-card__image|newsletter-story__image)\b/.test(img)) {
				assert.match(src, /^\/assets\/media\//);
				assert.doesNotMatch(img, /night-pixel-art/);
			} else if (img.includes('linux-section-photo__image')) {
				assert.match(src, /^\/assets\/media\/images\/linux-field\//);
				assert.doesNotMatch(img, /night-pixel-art/);
				assert.match(img, /srcset="[^"]*480w,/);
				assert.ok(existsSync(join(outputDirectory, src)));
			} else if (/^\/(?:tool-marks\/|assets\/media\/tools\/)|\/borgbackup-logo\./.test(src)) {
				assert.doesNotMatch(img, /night-pixel-art/);
				assert.ok(existsSync(join(outputDirectory, src)));
			} else if (path === join(outputDirectory, 'index.html') && !img.includes('night-pixel-art')) {
				assert.match(src, /\bneon-cafe-workshop\.|^\/images\/dark-services\/(linux|archive|managed-host)-pixel\.png$/);
			} else {
				assert.match(img, /\bnight-pixel-art\b/);
				assert.match(src, /^\/assets\/pixel\/[a-f0-9]+\.png$/);
				sprites.add(src);
			}
		}
	}
	assert.equal([...home.matchAll(/<img\b[^>]*\ssrc="\/tool-marks\//g)].length, 51);
	const consulting = readFileSync(join(outputDirectory, 'services/consulting.html'), 'utf8');
	assert.equal([...consulting.matchAll(/<img\b[^>]*src="\/tool-marks\//g)].length, 9);
	const backup = readFileSync(join(outputDirectory, 'services/backup.html'), 'utf8');
	assert.match(backup, /<img\b[^>]*src="[^"]*\/borgbackup-logo\.[a-f0-9]+\.svg"/);
	assert.match(home, /<picture\b[^>]*>[\s\S]*?data:image\/avif;base64,[\s\S]*?neon-cafe-workshop/);
	for (const file of ['news.html', 'news/fosdem-2026.html', 'news/php2shell-cve-2026-109618-109619.html', 'newsletter.html']) {
		const page = readFileSync(join(outputDirectory, file), 'utf8');
		assert.doesNotMatch(page, /\/assets\/pixel\//);
		assert.match(page, /(?:srcset|imagesrcset)="[^"]*\/assets\/media\//);
	}
	for (const src of sprites) {
		const png = readFileSync(join(outputDirectory, src));
		assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
		assert.ok(Math.max(png.readUInt32BE(16), png.readUInt32BE(20)) <= 128, src);
	}

	assert.equal(filesBelow(outputDirectory).some((path) => path.endsWith('.gz')), false);
});
