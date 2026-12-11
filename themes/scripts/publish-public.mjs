// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const destination = process.argv[2];
if (!destination) throw new Error('Supply the directory containing the vanilla build');
const reviewFiles = new Set(['always-compare.css', 'always-compare.js', 'live-divider.js',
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
	let html = (await readFile(join('build', path), 'utf8')).replace('<script src="/pane-bridge.js"></script>', '');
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
