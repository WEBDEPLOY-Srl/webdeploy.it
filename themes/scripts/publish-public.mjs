// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { comparisonDocument, paneDocumentMarkup } from '../night-preview.ts';

const destination = process.argv[2];
if (!destination) throw new Error('Supply the directory containing the vanilla build');
const reviewFiles = new Set(['compare-entry.css', 'early-access.html', 'early-access/confermato.html']);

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
	let html = (await readFile(join('build', path), 'utf8')).replace('<script src="/pane-bridge.js"></script>', '');
	// Keep the production policy for scripts while allowing SvelteKit to hydrate.
	for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
		const hash = createHash('sha256').update(match[1]).digest('hex');
		const url = '/_app/bootstrap-' + hash + '.js';
		await mkdir(join(destination, '_app'), { recursive: true });
		await writeFile(join(destination, url), match[1]);
		html = html.replace(match[0], '<script src="' + url + '"></script>');
	}
	await writePane('day', path, html);
	await writeFile(output, comparisonDocument(html.replace(/<script src="\/_app\/bootstrap-[^"]+"><\/script>/g, '')));
}

async function writePane(view, path, html) {
	const output = join(destination, '_panes', view, path);
	await mkdir(dirname(output), { recursive: true });
	await writeFile(output, paneDocumentMarkup(html, view).replace('<head>', '<head><meta name="robots" content="noindex, follow">').replace(/<meta name="robots" content="index, follow"\s*\/?>/gi, ''));
}

for (const entry of await readdir('night-site', { recursive: true, withFileTypes: true })) {
	if (!entry.isFile()) continue;
	const path = join(entry.parentPath, entry.name).slice('night-site/'.length);
	if (path.endsWith('.html') && path !== '404.html') {
		const html = await readFile(join('night-site', path), 'utf8');
		await writePane('night', path, html);
		if (['newsletter.html', 'newsletter/confirmed.html', 'security.html'].includes(path)) {
			const output = join(destination, path);
			await rm(output + '.gz', { force: true });
			await writeFile(output, comparisonDocument(await readFile(output, 'utf8')));
		}
	}
}
await cp('night-site/assets', join(destination, 'assets'), {recursive: true});
