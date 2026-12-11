// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const destination = process.argv[2];
if (!destination) throw new Error('Supply the directory containing the vanilla build');
const reviewFiles = new Set(['always-compare.css', 'always-compare.js', 'live-divider.js', 'open-comparison.js',
	'dark-pixel-art.css', 'dark-home-sections.css', 'dark-home-tools.js',
	'compare-entry.css', 'pane-bridge.js', 'early-access.html', 'early-access/confermato.html']);

for (const entry of await readdir('build', { recursive: true, withFileTypes: true })) {
	if (!entry.isFile()) continue;
	const path = join(entry.parentPath, entry.name).slice('build/'.length);
	if (reviewFiles.has(path)) continue;
	const output = join(destination, path);
	await mkdir(dirname(output), { recursive: true });
	// nginx otherwise serves compressed files from the previous vanilla build.
	await rm(output + '.gz', { force: true });
	if (!path.endsWith('.html')) {
		await copyFile(join('build', path), output);
		continue;
	}
	let html = (await readFile(join('build', path), 'utf8'));
	// Keep the production policy for scripts while allowing SvelteKit to hydrate.
	for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
		const hash = createHash('sha256').update(match[1]).digest('hex');
		const url = '/_app/bootstrap-' + hash + '.js';
		await mkdir(join(destination, '_app'), { recursive: true });
		await writeFile(join(destination, url), match[1]);
		html = html.replace(match[0], '<script src="' + url + '"></script>');
	}
	await writeFile(output, html);
}

// The signup flow, disclosure page and error document retain their native scripts.
await copyFile('src/lib/light-shell.css', join(destination, 'inwd-shell.css'));
for (const file of ['newsletter.html', 'newsletter/confirmed.html', 'security.html', '404.html']) {
	const output = join(destination, file);
	const html = (await readFile(output, 'utf8'))
		.replace('name="color-scheme" content="dark"', 'name="color-scheme" content="light"')
		.replace('name="theme-color" content="#050a10"', 'name="theme-color" content="#ffffff"')
		.replace(/<link rel="icon"[^>]*>/, '<link rel="icon" type="image/png" href="/favicon.png">')
		.replace('class="site-shell ', 'class="site-shell home-preview ')
		.replace('</head>', '<link rel="stylesheet" href="/inwd-shell.css"><link rel="stylesheet" href="/inwd-native.css"></head>');
	await rm(output + '.gz', { force: true });
	await writeFile(output, html);
}
