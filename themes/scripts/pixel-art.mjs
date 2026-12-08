// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import sharp from 'sharp';

const spriteDirectory = '/assets/pixel/';
const naturalArtwork = [
	[/\/inwd-managed-host(?:-600)?\./, 'design-art/managed-host.webp'],
	[/\/inwd-trunk-rack(?:-500)?\./, 'inwd-art/trunk-rack.webp']
];

// Generated HTML uses double-quoted, root-relative image attributes.
function attr(tag, name) {
	return tag.match(new RegExp('\\s' + name + '="([^"]*)"', 'i'))?.[1];
}

function candidates(tag, name) {
	const value = attr(tag, name);
	return value ? value.split(',').map((part) => part.trim().split(/\s+/)[0]) : [];
}

function gridSize(tag) {
	if (/ws-demo__(?:frame|preview)|kiosk-demo__frame/.test(tag)) return 128;
	if (tag.includes('article-image') || tag.includes('newsletter-story__image')) return 96;
	if (tag.includes('news-card__image')) return 64;
	return 32;
}

async function generateSprite(stage, staticRoot, src, size) {
	const path = resolve(stage, '.' + src);
	if (!path.startsWith(stage + sep)) throw new Error('Image outside night build: ' + src);
	const original = sharp(path);
	const {width, height} = await original.metadata();
	const scale = Math.min(1, size / Math.max(width, height));
	const w = Math.max(1, Math.round(width * scale));
	const h = Math.max(1, Math.round(height * scale));
	const alternate = naturalArtwork.find(([pattern]) => pattern.test(src));
	const clear = { r: 0, g: 0, b: 0, alpha: 0 };
	const image = alternate ? sharp(join(staticRoot, alternate[1])).trim({ background: clear }) : original;
	const bytes = await image.resize(w, h, {fit: 'contain', background: clear})
		.png({palette: true, colours: 64, dither: 0}).toBuffer();
	const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
	const url = spriteDirectory + hash + '.png';
	await writeFile(join(stage, url), bytes);
	return {url, w, h};
}

function keepOriginal(src, tag) {
	return /\bsite-logo__image\b/.test(tag) || /\/(?:webdeploy-icon|wd-wordmark|webdeploy-logo)[.-]/.test(src)
		|| src.includes('/neon-cafe-workshop.') || src.startsWith('/images/dark-services/')
		|| src.startsWith('/tool-marks/') || src.startsWith('/assets/media/tools/')
		|| src.includes('/borgbackup-logo.') || src.startsWith(spriteDirectory);
}

export async function pixelateNightPages(stage, pages, staticRoot) {
	await mkdir(join(stage, spriteDirectory), {recursive: true});
	const sprites = new Map();
	for (const path of pages) {
		const html = await readFile(path, 'utf8');
		const replaced = new Set();
		const chunks = [];
		let end = 0;
		for (const match of html.matchAll(/<picture\b[^>]*>[\s\S]*?<\/picture>|<img\b[^>]*>/gi)) {
			const block = match[0];
			const img = block.match(/<img\b[^>]*>/i)?.[0];
			const src = img && attr(img, 'src');
			if (!src || !src.startsWith('/') || src.startsWith('//') || keepOriginal(src, img)) continue;

			// A news card's fallback points to the full article image. Use its 16:9 crop.
			const sources = block.match(/<source\b[^>]*>/gi) ?? [];
			const variants = [...sources, img].flatMap((tag) => candidates(tag, 'srcset'));
			const selected = img.includes('news-card__image') && variants.length ? variants[0] : src;
			const size = gridSize(img);
			const key = selected + ':' + size;
			if (!sprites.has(key)) sprites.set(key, await generateSprite(stage, staticRoot, selected, size));
			const {url, w, h} = sprites.get(key);
			for (const original of [src, ...variants]) replaced.add(original);

			const classes = [attr(img, 'class'), 'night-pixel-art'].filter(Boolean).join(' ');
			let attributes = ' class="' + classes + '" src="' + url + '" data-pixel-width="' + w + '" data-pixel-height="' + h + '"';
			if (/\barticle-image\b/.test(classes)) attributes += ' data-share-source="' + src + '"';
			const tag = img.replace(/\s(?:class|src|srcset|sizes)="[^"]*"/gi, '').replace(/^<img\b/i, '<img' + attributes);
			// Keep picture wrappers used to position the live kiosk and newsletter artwork.
			chunks.push(html.slice(end, match.index), block.replace(/<source\b[^>]*>/gi, '').replace(img, () => tag));
			end = match.index + block.length;
		}
		chunks.push(html.slice(end));
		const result = chunks.join('').replace(/<link\b[^>]*>/gi, (tag) => {
			if (attr(tag, 'as') !== 'image' || attr(tag, 'rel') !== 'preload') return tag;
			return [attr(tag, 'href'), ...candidates(tag, 'imagesrcset')].some((url) => replaced.has(url)) ? '' : tag;
		});
		await writeFile(path, result);
	}
}
