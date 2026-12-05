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
	for (const path of htmlPages) {
		assert.match(readFileSync(path, 'utf8'), /href="\/paragraphs\.css"/);
	}
	assert.equal(filesBelow(outputDirectory).some((path) => path.endsWith('.gz')), false);
});
