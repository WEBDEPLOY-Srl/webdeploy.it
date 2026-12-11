// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pixelateNightPages } from './pixel-art.mjs';
import {
	cp,
	mkdtemp,
	mkdir,
	readdir,
	readFile,
	realpath,
	rename,
	rm,
	stat,
	writeFile
} from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptPath = fileURLToPath(import.meta.url);
const themesRoot = dirname(dirname(scriptPath));
const repositoryRoot = resolve(themesRoot, '..');
const nightSourceRoot = join(themesRoot, 'night');
const staticRoot = join(themesRoot, 'static');
const outputRoot = join(themesRoot, 'night-site');
const htmlExtension = /\.html$/i;
const assetExtension = /\.(?:avif|css|gif|ico|jpe?g|js|json|mjs|pdf|png|svg|txt|webp|woff2?|xml|wasm)$/i;

function uniqueMatch(text, pattern, label) {
	const globalPattern = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
	const matches = [...text.matchAll(globalPattern)];
	if (matches.length !== 1) throw new Error(`${label}: expected one match, found ${matches.length}`);
	return matches[0];
}

function replaceUnique(text, pattern, replacement, label) {
	const match = uniqueMatch(text, pattern, label);
	const value = typeof replacement === 'function' ? replacement(match[0], ...match.slice(1)) : replacement;
	return text.slice(0, match.index) + value + text.slice(match.index + match[0].length);
}

function replaceRegion(text, startMarker, endMarker, replacement, label) {
	const start = text.indexOf(startMarker);
	if (start < 0 || text.indexOf(startMarker, start + startMarker.length) >= 0)
		throw new Error(`${label}: expected one start marker`);
	const end = text.indexOf(endMarker, start + startMarker.length);
	if (end < 0 || text.indexOf(endMarker, end + endMarker.length) >= 0)
		throw new Error(`${label}: expected one end marker after its start`);
	return text.slice(0, start) + replacement + text.slice(end + endMarker.length);
}

function escapeAttribute(value) {
	return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function setMetaContent(html, name, value, label) {
	const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const pattern = new RegExp(`(<meta\\s+(?:name|property)="${escapedName}"\\s+content=")[^"]*(">)`);
	return replaceUnique(html, pattern, (_match, before, after) => before + escapeAttribute(value) + after, label);
}

async function readPartial(name) {
	return (await readFile(join(nightSourceRoot, 'partials', name), 'utf8')).trimEnd();
}

async function replaceSharedNavigation(html, fragments) {
	html = replaceUnique(
		html,
		/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/,
		fragments.desktop,
		'desktop navigation'
	);
	html = replaceUnique(
		html,
		/<template id="mobile-navigation-template">[\s\S]*?<\/template>/,
		fragments.mobile,
		'mobile navigation'
	);
	return replaceUnique(
		html,
		/<nav class="fallback-nav"[^>]*>[\s\S]*?<\/nav>/,
		fragments.fallback,
		'noscript navigation'
	);
}

function insertHeadStylesheet(html, href, label) {
	const escapedHref = href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const existing = new RegExp(`<link rel="stylesheet" href="${escapedHref}" \/>`);
	const existingCount = [...html.matchAll(new RegExp(existing.source, 'g'))].length;
	if (existingCount === 1) return html;
	if (existingCount > 1) throw new Error(`${label}: found duplicate stylesheet links`);
	return replaceUnique(
		html,
		/\n\t<\/head>/,
		`\n\t\t<link rel="stylesheet" href="${href}" />\n\t</head>`,
		`${label} insertion point`
	);
}

function addHomeSectionStyles(html) {
	const stylesheet = '<link rel="stylesheet" href="/dark-home-sections.css">';
	for (const [pattern, label] of [
		[/<template id="home-page-styles">([\s\S]*?)<\/template>/, 'home deferred styles'],
		[/<noscript>(<link rel="stylesheet" href="\/assets\/build\/[a-f0-9]{16}\/css\/page-[a-f0-9]{16}\.css">)<\/noscript>/, 'home noscript styles']
	]) {
		const match = uniqueMatch(html, pattern, label);
		if (match[0].includes('dark-home-sections.css')) continue;
		const updated = label === 'home noscript styles'
			? `<noscript>${match[1]}${stylesheet}</noscript>`
			: `<template id="home-page-styles">${match[1]}${stylesheet}</template>`;
		html = replaceUnique(html, pattern, updated, label);
	}
	return html;
}

function currentAssetBase(html) {
	const matches = [...html.matchAll(/\/assets\/build\/([a-f0-9]{16})\//g)];
	const hashes = new Set(matches.map((match) => match[1]));
	if (hashes.size !== 1) throw new Error(`Expected one native asset build hash, found ${hashes.size}`);
	return `/assets/build/${[...hashes][0]}`;
}

function digestPrefix(bytes, length) {
	return createHash('sha256').update(bytes).digest('hex').slice(0, length);
}

function updateHomePage(html, fragments, assetBase, directoryScriptName) {
	html = replaceRegion(
		html,
		'\n\t<section id="services" class="home-section home-services"',
		'\n\t<section class="contact-band"',
		'\n' + fragments.homeServices.trimEnd() + '\n\t<section class="contact-band"',
		'home services and tools directory'
	);
	html = addHomeSectionStyles(html);
	return replaceUnique(
		html,
		/<script type="module" src="\/assets\/build\/[a-f0-9]{16}\/js\/home-start\.mjs"><\/script>/,
		`<script type="module" src="${assetBase}/js/${directoryScriptName}"></script>`,
		'home directory entry point'
	);
}

function setPageTitle(html, value, label) {
	return replaceUnique(html, /<title>[^<]*<\/title>/, `<title>${value}</title>`, label);
}

function updateTotemPage(html, metadata, main) {
	html = setPageTitle(html, metadata.title, 'kiosk title');
	for (const [key, value] of [
		['description', metadata.description],
		['title', metadata.metaTitle],
		['og:title', metadata.ogTitle],
		['og:description', metadata.ogDescription],
		['twitter:title', metadata.twitterTitle],
		['twitter:description', metadata.twitterDescription]
	]) html = setMetaContent(html, key, value, `kiosk ${key}`);
	return replaceUnique(html, /<main id="main-content"[^>]*>[\s\S]*?<\/main>/, main, 'kiosk page content');
}

function updateManifestoPage(html, metadata, main) {
	html = setMetaContent(html, 'description', metadata.description, 'manifesto description');
	html = setMetaContent(html, 'og:description', metadata.ogDescription, 'manifesto Open Graph description');
	html = setMetaContent(html, 'twitter:description', metadata.twitterDescription, 'manifesto Twitter description');
	return replaceUnique(html, /<main id="main-content"[^>]*>[\s\S]*?<\/main>/, main, 'manifesto page content');
}

function localAssetPath(value) {
	try {
		const url = new URL(value, 'https://webdeploy.it');
		if (url.origin !== 'https://webdeploy.it') return null;
		const path = decodeURIComponent(url.pathname);
		if (!path.startsWith('/') || path.includes('\\') || path.split('/').includes('..')) return null;
		return assetExtension.test(path) ? path : null;
	} catch {
		return null;
	}
}

function referencedAssets(html, extraFiles) {
	const references = new Set();
	for (const match of html.matchAll(/\b(?:href|src|srcset|imagesrcset|poster|data-image)="([^"]+)"/g)) {
		for (const item of match[1].split(',')) {
			const value = item.trim().split(/\s+/)[0];
			const path = localAssetPath(value);
			if (path) references.add(path);
		}
	}
	for (const text of extraFiles) {
		for (const match of text.matchAll(/url\(\s*["']?(\/[^"')\s]+)["']?\s*\)/g)) {
			const path = localAssetPath(match[1]);
			if (path) references.add(path);
		}
		for (const match of text.matchAll(/\b(?:from\s*|import\s*\()\s*["'](\/[^"']+)["']/g)) {
			const path = localAssetPath(match[1]);
			if (path) references.add(path);
		}
	}
	return [...references].sort();
}

function inside(root, path) {
	return path === root || path.startsWith(root + sep);
}

async function copyStaticDependency(output, path) {
	const relativePath = path.slice(1);
	const destination = resolve(output, relativePath);
	if (!inside(resolve(output), destination)) throw new Error(`Invalid local asset path: ${path}`);
	try {
		if ((await stat(destination)).isFile()) return;
	} catch {}
	const staticSource = resolve(staticRoot, relativePath);
	const nightSource = resolve(nightSourceRoot, 'static', relativePath);
	if (!inside(resolve(staticRoot), staticSource) || !inside(resolve(nightSourceRoot), nightSource))
		throw new Error(`Invalid static asset path: ${path}`);
	let source = staticSource;
	let sourceStat;
	try {
		sourceStat = await stat(source);
	} catch {
		source = nightSource;
		try {
			sourceStat = await stat(source);
		} catch {
			throw new Error(`Missing dark asset ${path}; no matching theme source exists`);
		}
	}
	if (!sourceStat.isFile()) throw new Error(`Static asset is not a file: ${path}`);
	await mkdir(dirname(destination), { recursive: true });
	await cp(source, destination);

	if (relativePath.startsWith('fonts/')) {
		const fontDirectory = join(staticRoot, 'fonts');
		for (const entry of await readdir(fontDirectory, { withFileTypes: true })) {
			if (!entry.isFile() || !/^(?:OFL-.*|.*LICENSE.*)\.txt$/i.test(entry.name)) continue;
			const notice = join(fontDirectory, entry.name);
			await cp(notice, join(output, 'fonts', entry.name));
		}
	}
}

async function listFiles(root) {
	const results = [];
	for (const entry of await readdir(root, { withFileTypes: true })) {
		const path = join(root, entry.name);
		if (entry.isDirectory()) results.push(...(await listFiles(path)));
		else if (entry.isFile()) results.push(path);
	}
	return results;
}

async function resolveReferencedAssets(output, htmlPages, extraFiles) {
	const allHtml = htmlPages.map((page) => page.contents).join('\n');
	const paths = referencedAssets(allHtml, extraFiles);
	for (const path of paths) await copyStaticDependency(output, path);
	const unresolved = [];
	for (const path of paths) {
		try {
			if (!(await stat(resolve(output, path.slice(1)))).isFile()) unresolved.push(path);
		} catch {
			unresolved.push(path);
		}
	}
	if (unresolved.length) throw new Error(`Unresolved static assets: ${unresolved.join(', ')}`);
}

async function useDirectoryLogos(html) {
	const brands = JSON.parse(await readFile(join(themesRoot, 'src/lib/assets/toolBrands.json'), 'utf8'));
	return html.replace(/<a\b[^>]*\bdata-consulting-tool="([^"]+)"[^>]*>[\s\S]*?<\/a>/g, (link, name) => {
		const brand = brands[name];
		if (!brand?.src) throw new Error('Missing homepage tool logo: ' + name);
		return link.replace(/(<img\b[^>]*?\ssrc=")[^"]+"/, (_, prefix) => prefix + escapeAttribute(brand.src) + '"');
	});
}

async function prepareOutput(nativeBuild, stage) {
	await cp(nativeBuild, stage, {
		recursive: true,
		filter: (path) => !path.endsWith('.gz')
	});
	const pages = (await listFiles(stage)).filter((path) => htmlExtension.test(path));
	if (pages.length < 15) throw new Error(`Native build is missing expected pages (${pages.length} found)`);
	const fragments = {
		desktop: await readPartial('desktop-nav.html'),
		mobile: await readPartial('mobile-nav.html'),
		fallback: await readPartial('fallback-nav.html'),
		homeServices: await readPartial('home-services-directory.html'),
		totemMain: await readPartial('totem-main.html'),
		manifestoMain: await readPartial('developer-manifesto-main.html')
	};
	const metadata = JSON.parse(await readFile(join(nightSourceRoot, 'metadata.json'), 'utf8'));
	const homePath = join(stage, 'index.html');
	let home = await readFile(homePath, 'utf8');
	const assetBase = currentAssetBase(home);
	const directoryBytes = await readFile(join(nightSourceRoot, 'assets/home-directory-start.mjs'));
	const directoryScriptName = `home-directory-start.${digestPrefix(directoryBytes, 12)}.mjs`;
	const directoryScriptPath = join(stage, assetBase.slice(1), 'js', directoryScriptName);
	await mkdir(dirname(directoryScriptPath), { recursive: true });
	await writeFile(directoryScriptPath, directoryBytes);
	home = await replaceSharedNavigation(home, fragments);
	home = updateHomePage(home, fragments, assetBase, directoryScriptName);
	await writeFile(homePath, home);

	const kioskCss = await readFile(join(nightSourceRoot, 'assets/kiosk-switch.css'));
	const kioskCssName = `kiosk-switch.${digestPrefix(kioskCss, 12)}.css`;
	const kioskCssPath = join(stage, assetBase.slice(1), 'css', kioskCssName);
	await mkdir(dirname(kioskCssPath), { recursive: true });
	await writeFile(kioskCssPath, kioskCss);

	const totemPath = join(stage, 'totem.html');
	let totem = await readFile(totemPath, 'utf8');
	totem = await replaceSharedNavigation(totem, fragments);
	totem = updateTotemPage(totem, metadata.totem, fragments.totemMain);
	totem = insertHeadStylesheet(totem, '/kiosk-landing.css', 'kiosk landing stylesheet');
	totem = insertHeadStylesheet(totem, `${assetBase}/css/${kioskCssName}`, 'kiosk switch stylesheet');
	await writeFile(totemPath, totem);

	const manifestoPath = join(stage, 'developer-manifesto.html');
	let manifesto = await readFile(manifestoPath, 'utf8');
	manifesto = await replaceSharedNavigation(manifesto, fragments);
	manifesto = updateManifestoPage(manifesto, metadata.manifesto, fragments.manifestoMain);
	await writeFile(manifestoPath, manifesto);

	for (const page of pages) {
		if (['index.html', 'totem.html', 'developer-manifesto.html'].includes(relative(stage, page))) continue;
		let html = await readFile(page, 'utf8');
		html = await replaceSharedNavigation(html, fragments);
		if (page === join(stage, 'services/consulting.html')) html = await useDirectoryLogos(html);
		await writeFile(page, html);
	}

	const extraTexts = [
		await readFile(join(nightSourceRoot, 'assets/home-directory-start.mjs'), 'utf8'),
		await readFile(join(nightSourceRoot, 'assets/kiosk-switch.css'), 'utf8'),
		await readFile(join(staticRoot, 'dark-home-sections.css'), 'utf8'),
		await readFile(join(staticRoot, 'paragraphs.css'), 'utf8'),
		await readFile(join(staticRoot, 'kiosk-landing.css'), 'utf8')
	];
	const pageContents = await Promise.all(pages.map(async (path) => {
		let contents = await readFile(path, 'utf8');
		contents = contents.replace('<div class="contact-map"', '<div class="contact-map" data-pixel-tiles');
		contents = insertHeadStylesheet(contents, '/paragraphs.css', 'paragraphs stylesheet');
		contents = insertHeadStylesheet(contents, '/dark-pixel-art.css', 'pixel art stylesheet');
		await writeFile(path, contents);
		return { contents };
	}));
	await resolveReferencedAssets(stage, pageContents, extraTexts);
	await pixelateNightPages(stage, pages, staticRoot);
	await validatePreparedPages(stage, pages, assetBase);
}

async function validatePreparedPages(output, pagePaths, assetBase) {
	for (const path of pagePaths) {
		const html = await readFile(path, 'utf8');
		if (!/<title>[^<]+<\/title>/i.test(html)) throw new Error(`Missing page title: ${relative(output, path)}`);
		if (!/<meta name="theme-color" content="#050a10"\s*\/>/i.test(html))
			throw new Error(`Dark theme color was lost: ${relative(output, path)}`);
		if (!/<meta name="color-scheme" content="dark"\s*\/>/i.test(html))
			throw new Error(`Dark color scheme was lost: ${relative(output, path)}`);
		for (const match of html.matchAll(/<script\b([^>]*)>/gi)) {
			if (!/\bsrc=/i.test(match[1]) && !/\btype="application\/ld\+json"/i.test(match[1]))
				throw new Error(`Executable inline script violates the site CSP: ${relative(output, path)}`);
		}
		if (/\s(?:on[a-z]+|style)\s*=/i.test(html))
			throw new Error(`Inline handler or style violates the site policy: ${relative(output, path)}`);
		if (!html.includes('href="/paragraphs.css"'))
			throw new Error(`Missing paragraphs stylesheet: ${relative(output, path)}`);
	}
	const home = await readFile(join(output, 'index.html'), 'utf8');
	if (!home.includes(`src="${assetBase}/js/home-directory-start.`))
		throw new Error('Home directory module does not use the current native asset base');
	const kiosk = await readFile(join(output, 'totem.html'), 'utf8');
	if (!kiosk.includes('href="/kiosk-landing.css"')) throw new Error('Missing kiosk landing stylesheet');
	const switchPath = kiosk.match(/href="(\/assets\/build\/[^"]+\/css\/kiosk-switch\.[a-f0-9]+\.css)"/)?.[1];
	if (!switchPath) throw new Error('Missing hashed kiosk switch stylesheet');
	try {
		if (!(await stat(join(output, switchPath.slice(1)))).isFile()) throw new Error('missing file');
	} catch {
		throw new Error('Kiosk switch stylesheet does not resolve');
	}
}

async function publish(stage) {
	const backup = join(themesRoot, `.night-site-backup-${process.pid}`);
	let hadPrevious = false;
	try {
		await rename(outputRoot, backup);
		hadPrevious = true;
	} catch (error) {
		if (error?.code !== 'ENOENT') throw error;
	}
	try {
		await rename(stage, outputRoot);
	} catch (error) {
		if (hadPrevious) await rename(backup, outputRoot);
		throw error;
	}
	if (hadPrevious) await rm(backup, { recursive: true, force: true });
}

export async function prepareNight() {
	const scratch = await mkdtemp(join(tmpdir(), 'webdeploy-night-'));
	const nativeOutput = join(scratch, 'vanilla-build');
	const stage = await mkdtemp(join(themesRoot, '.night-site-stage-'));
	try {
		execFileSync(process.execPath, [join(repositoryRoot, 'src/build.mjs'), '--out', nativeOutput], {
			cwd: repositoryRoot,
			stdio: 'inherit'
		});
		const nativeBuild = await realpath(nativeOutput);
		await prepareOutput(nativeBuild, stage);
		await publish(stage);
		process.stdout.write(`Prepared dark theme at ${relative(repositoryRoot, outputRoot)}\n`);
	} finally {
		await rm(stage, { recursive: true, force: true });
		await rm(scratch, { recursive: true, force: true });
	}
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
	prepareNight().catch((error) => {
		process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
		process.exitCode = 1;
	});
}
