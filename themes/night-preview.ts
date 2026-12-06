import { createReadStream, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { IncomingMessage, OutgoingHttpHeader, OutgoingHttpHeaders, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';

type PreviewView = 'day' | 'night';
type WriteHeadHeaders = OutgoingHttpHeaders | OutgoingHttpHeader[];
type PreviewResponse = ServerResponse & { __wdPreviewCacheHeaders?: true };

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const daySiteRoot = path.join(projectRoot, 'build');
const nightSiteRoot = path.join(projectRoot, 'night-site');
const nightAssetsRoot = path.join(nightSiteRoot, 'assets');
const projectRoutesRoot = path.join(projectRoot, 'src', 'routes');
const PAGE_CACHE_CONTROL = 'no-store';
const NIGHT_ONLY_REDIRECTS = new Map([
	['/newsletter', '/'],
	['/newsletter/confirmed', '/'],
	['/security', '/']
]);
const DAY_ONLY_REDIRECTS = new Map([
	['/early-access', '/'],
	['/early-access/confermato', '/']
]);
const CONTENT_TYPES = new Map([
	['.avif', 'image/avif'],
	['.css', 'text/css; charset=utf-8'],
	['.gif', 'image/gif'],
	['.html', 'text/html; charset=utf-8'],
	['.ico', 'image/x-icon'],
	['.jpeg', 'image/jpeg'],
	['.jpg', 'image/jpeg'],
	['.js', 'text/javascript; charset=utf-8'],
	['.json', 'application/json; charset=utf-8'],
	['.mjs', 'text/javascript; charset=utf-8'],
	['.md', 'text/markdown; charset=utf-8'],
	['.pdf', 'application/pdf'],
	['.png', 'image/png'],
	['.svg', 'image/svg+xml'],
	['.txt', 'text/plain; charset=utf-8'],
	['.webp', 'image/webp'],
	['.woff', 'font/woff'],
	['.woff2', 'font/woff2']
]);

function walkFiles(root: string): string[] {
	const files = [];
	for (const entry of readdirSync(root, { withFileTypes: true })) {
		const filePath = path.join(root, entry.name);
		if (entry.isDirectory()) files.push(...walkFiles(filePath));
		else if (entry.isFile()) files.push(filePath);
	}
	return files;
}

function routeFromHtmlFile(root: string, filePath: string): string | null {
	const relativePath = path.relative(root, filePath).split(path.sep).join('/');
	if (relativePath === '404.html' || relativePath.endsWith('.html.gz')) return null;
	if (!relativePath.endsWith('.html')) return null;
	if (relativePath === 'index.html') return '/';
	return `/${relativePath.slice(0, -'.html'.length)}`;
}

function loadNightPages(): Map<string, string> {
	const pages = new Map<string, string>();
	for (const filePath of walkFiles(nightSiteRoot)) {
		const route = routeFromHtmlFile(nightSiteRoot, filePath);
		if (route) pages.set(route, filePath);
	}
	return pages;
}

function loadDayPages(): Map<string, string> {
	const pages = new Map<string, string>();
	for (const filePath of walkFiles(daySiteRoot)) {
		const route = routeFromHtmlFile(daySiteRoot, filePath);
		if (route) pages.set(route, filePath);
	}
	return pages;
}

function loadDayRoutes(): Set<string> {
	const routes = new Set<string>();
	for (const filePath of walkFiles(projectRoutesRoot)) {
		if (path.basename(filePath) !== '+page.svelte') continue;
		const relativeDirectory = path.relative(projectRoutesRoot, path.dirname(filePath));
		const segments = relativeDirectory === '.' ? [] : relativeDirectory.split(path.sep);
		if (segments.some((segment) => segment.startsWith('[') || segment.startsWith('('))) continue;
		routes.add(segments.length ? `/${segments.join('/')}` : '/');
	}
	return routes;
}

function loadNightAssets(): Map<string, string> {
	const allowed = new Map<string, string>();
	for (const filePath of walkFiles(nightAssetsRoot)) {
		const realFilePath = realpathSync(filePath);
		if (!realFilePath.startsWith(`${nightAssetsRoot}${path.sep}`)) continue;
		const relativePath = path.relative(nightAssetsRoot, realFilePath).split(path.sep).join('/');
		if (relativePath.endsWith('.gz') || relativePath.endsWith('.map')) continue;
		allowed.set(`/assets/${relativePath}`, realFilePath);
	}
	return allowed;
}

function requestUrl(req: Pick<IncomingMessage, 'url'>): URL | null {
	try {
		return new URL(req.url ?? '/', 'http://vite.local');
	} catch {
		return null;
	}
}

function rawPathname(req: Pick<IncomingMessage, 'url'>): string {
	const requestTarget = req.url ?? '/';
	const queryIndex = requestTarget.indexOf('?');
	const pathname = queryIndex === -1 ? requestTarget : requestTarget.slice(0, queryIndex);
	return pathname || '/';
}

function normalizePathname(pathname: string): string | null {
	if (!pathname.startsWith('/') || pathname.startsWith('//') || pathname.includes('\\')) return null;
	const segments = pathname.split('/').slice(1);
	if (segments.at(-1) === '') segments.pop();
	if (segments.length === 1 && segments[0] === '') return '/';

	const decodedSegments = [];
	for (const segment of segments) {
		if (!segment) return null;
		let decoded;
		try {
			decoded = decodeURIComponent(segment);
		} catch {
			return null;
		}
		if (
			!decoded ||
			decoded === '.' ||
			decoded === '..' ||
			decoded.includes('/') ||
			decoded.includes('\\') ||
			decoded.includes('\0')
		) {
			return null;
		}
		decodedSegments.push(decoded);
	}
	return decodedSegments.length ? `/${decodedSegments.join('/')}` : '/';
}

function validView(value: string | null | undefined): PreviewView | null {
	return value === 'day' || value === 'night' ? value : null;
}

function pageHeaders(headers: WriteHeadHeaders | undefined): WriteHeadHeaders {
	if (Array.isArray(headers)) {
		const cleaned: OutgoingHttpHeader[] = [];
		for (let index = 0; index < headers.length; index += 2) {
			const name = String(headers[index] ?? '');
			if (name.toLowerCase() === 'cache-control') continue;
			cleaned.push(headers[index], headers[index + 1]);
		}
		cleaned.push('Cache-Control', PAGE_CACHE_CONTROL);
		return cleaned;
	}
	if (!headers) return { 'Cache-Control': PAGE_CACHE_CONTROL };
	if (typeof headers === 'object') {
		const cleaned: OutgoingHttpHeaders = Object.create(null);
		for (const [name, value] of Object.entries(headers)) {
			if (name.toLowerCase() === 'cache-control') continue;
			cleaned[name] = value;
		}
		cleaned['Cache-Control'] = PAGE_CACHE_CONTROL;
		return cleaned;
	}
	return headers;
}

function applyPageCacheHeaders(res: PreviewResponse): void {
	if (res.__wdPreviewCacheHeaders) return;
	res.__wdPreviewCacheHeaders = true;

	const originalSetHeader = res.setHeader.bind(res);
	res.setHeader = ((name: string, value: OutgoingHttpHeader) => {
		const normalizedName = String(name).toLowerCase();
		if (normalizedName === 'cache-control') value = PAGE_CACHE_CONTROL;
		return originalSetHeader(name, value);
	}) as ServerResponse['setHeader'];

	type WriteHead = (
		statusCode: number,
		statusMessageOrHeaders?: string | WriteHeadHeaders,
		headers?: WriteHeadHeaders
	) => ServerResponse;
	const originalWriteHead = res.writeHead.bind(res) as WriteHead;
	res.writeHead = ((statusCode: number, statusMessageOrHeaders?: string | WriteHeadHeaders, headers?: WriteHeadHeaders) => {
		originalSetHeader('Cache-Control', PAGE_CACHE_CONTROL);
		if (typeof statusMessageOrHeaders === 'string') {
			return originalWriteHead(statusCode, statusMessageOrHeaders, pageHeaders(headers));
		}
		return originalWriteHead(statusCode, pageHeaders(statusMessageOrHeaders));
	}) as ServerResponse['writeHead'];

	res.setHeader('Cache-Control', PAGE_CACHE_CONTROL);
}

function sendHtml(
	req: Pick<IncomingMessage, 'method'>,
	res: ServerResponse,
	html: string,
	status = 200
): void {
	const body = Buffer.from(html);
	res.statusCode = status;
	res.setHeader('Content-Type', 'text/html; charset=utf-8');
	res.setHeader('Content-Length', String(body.byteLength));
	if (req.method === 'HEAD') res.end();
	else res.end(body);
}

function sendRedirect(res: ServerResponse, location: string, status = 302): void {
	res.statusCode = status;
	res.setHeader('Location', location);
	res.setHeader('Content-Length', '0');
	res.end();
}

function redirectLocation(request: URL, targetPath: string, fragment: string | null = request.hash): string {
	const target = new URL(targetPath, 'http://vite.local');
	target.search = request.search;
	target.hash = fragment ?? '';
	return `${target.pathname}${target.search}${target.hash}`;
}

function htmlAttribute(tag: string, name: string): string | null {
	const match = tag.match(new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
	return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;'
	})[character]!);
}

function decodeHtmlEntities(value: string): string {
	return value.replace(/&(#(?:x[\da-f]+|\d+)|amp|lt|gt|quot|apos|#39);/gi, (_entity, name: string) => {
		if (name[0] === '#') {
			const codePoint = name[1]?.toLowerCase() === 'x' ? Number.parseInt(name.slice(2), 16) : Number.parseInt(name.slice(1), 10);
			return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : '';
		}
		return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[name.toLowerCase()] ?? _entity;
	});
}

function pageTitle(source: string, fallback: string): string {
	const match = source.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
	if (!match) return fallback;
	const title = decodeHtmlEntities(match[1].replace(/<[^>]*>/g, '').trim());
	return title || fallback;
}

function fallbackTitle(route: string | null): string {
	if (!route || route === '/') return 'WEBDEPLOY';
	return route
		.split('/')
		.filter(Boolean)
		.map((part) => part.replace(/[-_]+/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase()))
		.join(' · ');
}

function resourcePath(tag: string, attribute: string): string | null {
	const value = htmlAttribute(tag, attribute);
	if (!value) return null;
	try {
		return new URL(value, 'http://vite.local').pathname.toLowerCase();
	} catch {
		return null;
	}
}

function paneDocumentMarkup(source: string, view: PreviewView): string {
	let html = source;
	html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (script) =>
		resourcePath(script, 'src') === '/appearance.js' || resourcePath(script, 'src') === '/appearance-switch.js' || resourcePath(script, 'src') === '/pane-bridge.js'
			? ''
			: script
	);
	html = html.replace(/<link\b[^>]*>/gi, (link) =>
		resourcePath(link, 'href') === '/appearance-switch.css' ? '' : link
	);
	// Preserve Svelte head nodes for hydration. The pane response header controls indexing.
	html = html.replace(/<wd-appearance-switch\b[^>]*>[\s\S]*?<\/wd-appearance-switch\s*>/gi, '');
	html = html.replace(/<wd-appearance-switch\b[^>]*\/?\s*>/gi, '');
	if (view === 'night') {
		html = html.replace(/\sdata-(?:matomo-url|matomo-site|pixel-id|meta-pixel|meta-pixel-id)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '');
	}

	let foundHtml = false;
	html = html.replace(/<html\b([^>]*)>/i, (_tag, attributes: string) => {
		foundHtml = true;
		const cleanAttributes = attributes
			.replace(/\sdata-wd-view\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
			.replace(/\sdata-wd-pane\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
		return '<html' + cleanAttributes + ' data-wd-view="' + view + '" data-wd-pane="' + view + '">';
	});
	if (!foundHtml) throw new Error('Pane document has no html element');

	let foundHead = false;
	html = html.replace(/<head\b[^>]*>/i, (tag) => {
		foundHead = true;
		return tag + '\n\t\t<script src="/pane-bridge.js"></script>';
	});
	if (!foundHead) throw new Error('Pane document has no head element');
	return html;
}

function readSnapshot(root: string, filePath: string | undefined): string | null {
	if (!filePath) return null;
	try {
		const resolvedFilePath = realpathSync(filePath);
		if (!resolvedFilePath.startsWith(root + path.sep) || !statSync(resolvedFilePath).isFile()) return null;
		return readFileSync(resolvedFilePath, 'utf8');
	} catch {
		return null;
	}
}

function paneErrorHtml(view: PreviewView): string {
	const colors = view === 'night'
		? 'background:#050a10;color:#eff4f7;border-color:#28404c'
		: 'background:#fff;color:#17202a;border-color:#ccd5dc';
	return '<!doctype html><html lang="en" data-wd-view="' + view + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title><style>body{box-sizing:border-box;min-height:100vh;margin:0;padding:clamp(2rem,8vw,7rem);font:16px/1.5 system-ui,sans-serif;' + colors + '}h1{font-size:clamp(2rem,5vw,4rem)}p{max-width:38rem}</style></head><body><main><p>404</p><h1>Page not found</h1><p>This page is not available in this preview.</p></main></body></html>';
}

function paneFallback(route: string, view: PreviewView): { path: string; fragment?: string } | null {
	if (view === 'night' && route === '/services') return { path: '/', fragment: '#services' };
	const fallbackPath = (view === 'night' ? DAY_ONLY_REDIRECTS : NIGHT_ONLY_REDIRECTS).get(route);
	return fallbackPath ? { path: fallbackPath } : null;
}

function paneLocation(request: URL, view: PreviewView, targetPath = request.pathname, fragment?: string): string {
	const target = new URL(targetPath, 'http://vite.local');
	target.search = request.search;
	target.searchParams.delete('compare');
	target.searchParams.set('__wd_pane', view);
	target.hash = fragment ?? request.hash;
	return `${target.pathname}${target.search}${target.hash}`;
}

function shellLocation(request: URL, view: PreviewView): string {
	const target = new URL(request.href);
	target.searchParams.delete('compare');
	target.searchParams.set('__wd_pane', view);
	target.hash = '';
	return `${target.pathname}${target.search}`;
}

function pageFavicon(source: string): string {
	for (const link of source.match(/<link\b[^>]*>/gi) ?? []) {
		const relations = htmlAttribute(link, 'rel')?.toLowerCase().split(/\s+/) ?? [];
		if (!relations.some((relation) => relation === 'icon' || relation === 'shortcut')) continue;
		const href = htmlAttribute(link, 'href');
		if (!href) continue;
		try {
			const resolved = new URL(href, 'http://vite.local');
			if (resolved.origin === 'http://vite.local') return resolved.pathname + resolved.search;
		} catch {
			continue;
		}
	}
	return '/favicon.png';
}

/** Keep the route's campaign metadata in the outer document for link previews. */
function sharingMetadata(source: string | null): string {
	const head = source?.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
	const tags: string[] = [];
	for (const tag of head.match(/<(?:meta|link)\b[^>]*>/gi) ?? []) {
		if (/^<link/i.test(tag)) {
			if (htmlAttribute(tag, 'rel') !== 'canonical') continue;
			const href = htmlAttribute(tag, 'href');
			if (href) tags.push('<link rel="canonical" href="' + escapeHtml(decodeHtmlEntities(href)) + '">');
			continue;
		}
		const property = htmlAttribute(tag, 'property');
		const key = property ?? htmlAttribute(tag, 'name');
		if (!key || !/^(?:og:[a-z_:]+|twitter:[a-z_:]+|description)$/i.test(key)) continue;
		const content = htmlAttribute(tag, 'content');
		if (content === null) continue;
		tags.push('<meta ' + (property ? 'property' : 'name') + '="' + key + '" content="' + escapeHtml(decodeHtmlEntities(content)) + '">');
	}
	return tags.join('\n');
}

function shellHtml(request: URL, title: string, favicon: string, source: string | null): string {
	const nightSrc = escapeHtml(shellLocation(request, 'night'));
	const daySrc = escapeHtml(shellLocation(request, 'day'));
	return '<!doctype html><html lang="en" data-wd-shell><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' + escapeHtml(title) + '</title>' + sharingMetadata(source) + '<link rel="icon" href="' + escapeHtml(favicon) + '"><link rel="stylesheet" href="/always-compare.css"><script src="/live-divider.js" defer></script><script src="/always-compare.js" defer></script></head><body><main id="wd-stage" style="--wd-split:100%"><wd-live-divider></wd-live-divider><iframe id="wd-night" title="Night site" src="' + nightSrc + '" loading="eager" tabindex="-1" inert></iframe><iframe id="wd-day" title="Day site" src="' + daySrc + '" loading="eager"></iframe></main></body></html>';
}

function comparisonLocation(request: URL): string {
	const target = new URL(request.href);
	target.searchParams.delete('__wd_pane');
	target.searchParams.set('compare', '1');
	return `${target.pathname}${target.search}${target.hash}`;
}

function primaryDocumentMarkup(source: string, request: URL, view: PreviewView): string {
	const href = escapeHtml(comparisonLocation(request));
	const entry = '<a class="wd-open-comparison" data-sveltekit-reload href="' + href + '">';

	if (view === 'day') {
		// The prerendered layout owns this link. Include this request’s query before hydration.
		return source.replace(/<a class="wd-open-comparison"[^>]*>/, () => entry);
	}
	return source
		.replace('</head>', '<link rel="stylesheet" href="/compare-entry.css">\n</head>')
		.replace(/<body\b[^>]*>/i, (tag) => tag + entry + 'Compare themes</a>');
}

function shellTitleSource(route: string | null, dayPages: Map<string, string>, nightPages: Map<string, string>): string | null {
	if (!route) return null;
	return readSnapshot(daySiteRoot, dayPages.get(route)) ?? readSnapshot(nightSiteRoot, nightPages.get(route));
}

function sendShell(
	req: IncomingMessage,
	res: ServerResponse,
	url: URL,
	route: string | null,
	dayRoutes: Set<string>,
	dayPages: Map<string, string>,
	nightPages: Map<string, string>
): void {
	const knownRoute = Boolean(route && (dayRoutes.has(route) || dayPages.has(route) || nightPages.has(route)));
	const source = shellTitleSource(route, dayPages, nightPages);
	const fallback = knownRoute ? fallbackTitle(route) : 'Page not found';
	const title = source ? pageTitle(source, fallback) : fallback;
	const favicon = source ? pageFavicon(source) : '/favicon.png';
	sendHtml(req, res, shellHtml(url, title, favicon, source), knownRoute ? 200 : 404);
}

function sendPaneDocument(
	req: IncomingMessage,
	res: ServerResponse,
	view: PreviewView,
	url: URL,
	route: string | null,
	dayPages: Map<string, string>,
	dayRoutes: Set<string>,
	nightPages: Map<string, string>,
	viteCanServeDay: boolean,
	next: Connect.NextFunction
): void {
	if (!route) {
		sendHtml(req, res, paneErrorHtml(view), 404);
		return;
	}
	const pages = view === 'day' ? dayPages : nightPages;
	const root = view === 'day' ? daySiteRoot : nightSiteRoot;
	const source = readSnapshot(root, pages.get(route));
	if (source !== null) {
		sendHtml(req, res, paneDocumentMarkup(source, view));
		return;
	}
	const fallback = paneFallback(route, view);
	if (fallback) {
		sendRedirect(res, paneLocation(url, view, fallback.path, fallback.fragment));
		return;
	}
	if (view === 'day' && viteCanServeDay && dayRoutes.has(route)) {
		next();
		return;
	}
	const notFoundRoot = view === 'day' ? daySiteRoot : nightSiteRoot;
	const notFound = readSnapshot(notFoundRoot, path.join(notFoundRoot, '404.html'));
	if (notFound !== null) {
		sendHtml(req, res, paneDocumentMarkup(notFound, view), 404);
		return;
	}
	sendHtml(req, res, paneErrorHtml(view), 404);
}

function sendNotFound(req: IncomingMessage, res: ServerResponse): void {
	res.setHeader('X-Robots-Tag', 'noindex, follow');
	sendHtml(req, res, paneErrorHtml('day'), 404);
}

function isDocumentRequest(
	req: IncomingMessage,
	url: URL | null,
	normalizedPath: string | null
): boolean {
	if (req.method !== 'GET' && req.method !== 'HEAD') return false;
	if (!url || url.origin !== 'http://vite.local') return false;
	if (!normalizedPath) return true;
	if (
		normalizedPath.startsWith('/_app/') ||
		normalizedPath.startsWith('/@') ||
		normalizedPath.startsWith('/src/') ||
		normalizedPath.startsWith('/node_modules/') ||
		normalizedPath.startsWith('/.svelte-kit/') ||
		normalizedPath.startsWith('/__vite_') ||
		normalizedPath === '/__open-in-editor' ||
		/(?:^|\/)__data\.json$/i.test(normalizedPath) ||
		url.searchParams.has('x-sveltekit-invalidated')
	) {
		return false;
	}
	return !/\.(?:avif|css|gif|ico|jpe?g|js|json|map|md|mjs|pdf|png|svg|txt|webp|woff2?|xml|ts|tsx|jsx|svelte|vue|wasm|webmanifest)$/i.test(
		normalizedPath
	);
}

function isNoindexVariant(url: URL): boolean {
	return url.searchParams.has('__wd_pane') || url.searchParams.get('compare') === '1';
}

function isNightAssetRequest(pathname: string, normalizedPath: string | null): boolean {
	const isAssetsPath = (value: string | null | undefined): boolean => value === '/assets' || Boolean(value?.startsWith('/assets/'));
	if (isAssetsPath(pathname) || isAssetsPath(normalizedPath)) return true;
	try {
		return isAssetsPath(decodeURIComponent(pathname));
	} catch {
		return false;
	}
}

function availableDayPages(): Map<string, string> {
	try {
		return loadDayPages();
	} catch {
		return new Map();
	}
}

function createMiddleware(
	nightPages: Map<string, string>,
	dayPages: Map<string, string>,
	dayRoutes: Set<string>,
	nightAssets: Map<string, string>,
	viteCanServeDay: boolean
): Connect.NextHandleFunction {
	return (req, res, next) => {
		const url = requestUrl(req);
		const pathname = rawPathname(req);
		const route = normalizePathname(pathname);
		const isAssetRequest = isNightAssetRequest(pathname, route);
		if (url && isNoindexVariant(url)) res.setHeader('X-Robots-Tag', 'noindex, follow');

		if (isAssetRequest) {
			if (req.method !== 'GET' && req.method !== 'HEAD') {
				res.statusCode = 405;
				res.setHeader('Allow', 'GET, HEAD');
				res.setHeader('Content-Length', '0');
				res.end();
				return;
			}
			const filePath = route ? nightAssets.get(route) : null;
			if (!filePath) {
				res.statusCode = 404;
				res.setHeader('Content-Length', '0');
				res.end();
				return;
			}
			let resolvedFilePath;
			try {
				resolvedFilePath = realpathSync(filePath);
				if (!resolvedFilePath.startsWith(`${nightAssetsRoot}${path.sep}`)) throw new Error('Outside night assets');
				if (!statSync(resolvedFilePath).isFile()) throw new Error('Not a file');
			} catch {
				res.statusCode = 404;
				res.setHeader('Content-Length', '0');
				res.end();
				return;
			}
			const details = statSync(resolvedFilePath);
			const extension = path.extname(resolvedFilePath).toLowerCase();
			res.statusCode = 200;
			res.setHeader('Content-Type', CONTENT_TYPES.get(extension) ?? 'application/octet-stream');
			res.setHeader('Content-Length', String(details.size));
			res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
			res.setHeader('X-Content-Type-Options', 'nosniff');
			if (req.method === 'HEAD') res.end();
			else {
				const stream = createReadStream(resolvedFilePath);
				stream.on('error', () => {
					if (res.headersSent) res.destroy();
					else {
						res.statusCode = 404;
						res.removeHeader('Content-Length');
						res.end();
					}
				});
				stream.pipe(res);
			}
			return;
		}

		if (!isDocumentRequest(req, url, route)) return next();
		if (!url) return next();
		applyPageCacheHeaders(res as PreviewResponse);

		if (route) {
			const clean = route.replace(/\.html$/, '');
			const canonical = clean === '/index' ? '/' : clean;
			if (canonical !== pathname && (dayRoutes.has(canonical) || nightPages.has(canonical))) {
				sendRedirect(res, redirectLocation(url, canonical), 301);
				return;
			}
		}
		const paneView = validView(url.searchParams.get('__wd_pane'));
		if (paneView) {
			sendPaneDocument(req, res, paneView, url, route, dayPages, dayRoutes, nightPages, viteCanServeDay, next);
			return;
		}
		if (url.searchParams.get('compare') === '1') {
			sendShell(req, res, url, route, dayRoutes, dayPages, nightPages);
			return;
		}
		if (!route) {
			sendNotFound(req, res);
			return;
		}

		const daySource = readSnapshot(daySiteRoot, dayPages.get(route));
		if (daySource !== null) {
			sendHtml(req, res, primaryDocumentMarkup(daySource, url, 'day'));
			return;
		}
		if (viteCanServeDay && dayRoutes.has(route)) return next();

		const nightSource = readSnapshot(nightSiteRoot, nightPages.get(route));
		if (nightSource !== null) {
			sendHtml(req, res, primaryDocumentMarkup(nightSource, url, 'night'));
			return;
		}
		sendNotFound(req, res);
	};
}

export function nightPreviewPlugin(): Plugin {
	const nightPages = loadNightPages();
	const dayPages = availableDayPages();
	const dayRoutes = loadDayRoutes();
	const nightAssets = loadNightAssets();

	if (!nightPages.has('/')) throw new Error('Night preview snapshot is missing index.html');
	if (!nightAssets.size) throw new Error('Night preview snapshot is missing public assets');

	const middleware = createMiddleware(nightPages, new Map(), dayRoutes, nightAssets, true);
	const previewMiddleware = createMiddleware(nightPages, dayPages, dayRoutes, nightAssets, false);
	return {
		name: 'webdeploy-night-preview-routing',
		enforce: 'pre',
		configureServer(server) {
			server.middlewares.use(middleware);
		},
		configurePreviewServer(server) {
			server.middlewares.use(previewMiddleware);
		}
	};
}
