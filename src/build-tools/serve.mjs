// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { createServer, request } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { within } from './files.mjs';

/** @type {Record<string,string>} */
const types = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css',
	'.mjs': 'text/javascript',
	'.js': 'text/javascript',
	'.json': 'application/json',
	'.xml': 'application/xml',
	'.txt': 'text/plain',
	'.woff2': 'font/woff2',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.avif': 'image/avif'
};

/** @param {string} file @returns {Promise<boolean>} */
async function isFile(file) {
	try {
		return (await stat(file)).isFile();
	} catch (error) {
		if (
			error instanceof Error &&
			'code' in error &&
			(error.code === 'ENOENT' || error.code === 'ENOTDIR')
		)
			return false;
		throw error;
	}
}

/**
 * The relay forwards nginx's original status, headers and encoded body. Local
 * preview canonicalizes page slashes; acceptance always uses real nginx.
 * @param {{root:string, upstream?:URL}} options
 * @returns {import('node:http').Server}
 */
export function previewServer({ root, upstream }) {
	return createServer(async (req, res) => {
		try {
			if (upstream) {
				const forward = request(
					{
						hostname: upstream.hostname,
						port: upstream.port || 80,
						path: req.url,
						method: req.method,
						headers: req.headers
					},
					(origin) => {
						res.writeHead(origin.statusCode ?? 502, origin.rawHeaders);
						origin.pipe(res);
					}
				);
				forward.on('error', () => {
					res.writeHead(502);
					res.end();
				});
				req.pipe(forward);
				return;
			}
			const requestTarget = (req.url ?? '/').replace(/^\/+/, '/');
			const url = new URL(requestTarget, 'http://localhost');
			const pathname = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/');
			const cleanPath = pathname.replace(/\/+$/, '') || '/';
			const short = cleanPath.replace(/^\/+/, '');
			const alias = /^\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)(?:\.html|\/)$/.exec(pathname);
			const page = pathname === '/index' ? 'index' : alias?.[1];
			if (page && page !== '404' && await isFile(within(root, page + '.html'))) {
				const canonical = page === 'index' ? '/' : '/' + page;
				res.writeHead(301, { location: canonical + url.search });
				res.end();
				return;
			}
			if ((!pathname.endsWith('/') || pathname === '/') && short !== '404' && short !== '404.html') {
				const view = url.searchParams.get('__wd_pane');
				if (view === 'day' || view === 'night' || url.searchParams.get('compare') === '1') res.setHeader('X-Robots-Tag', 'noindex, follow');
				if (view === 'day' && ['newsletter', 'newsletter/confirmed', 'security'].includes(short) && await isFile(within(root, '_panes/day/index.html'))) {
					res.writeHead(302, {location: '/' + url.search});
					res.end();
					return;
				}
				const candidates = short ? [short, short + '.html'] : ['index.html'];
				if (view === 'day' || view === 'night') candidates.unshift('_panes/' + view + '/' + (short || 'index') + '.html');
				for (const name of candidates) {
					const path = within(root, name);
					if (!(await isFile(path))) continue;
					res.writeHead(200, {
						'content-type': types[extname(path)] ?? 'application/octet-stream'
					});
					res.end(req.method === 'HEAD' ? undefined : await readFile(path));
					return;
				}
			}
			const fallback = within(root, '404.html');
			res.writeHead(404, { 'content-type': types['.html'] });
			res.end(
				req.method === 'HEAD' || !(await isFile(fallback)) ? undefined : await readFile(fallback)
			);
		} catch {
			if (!res.headersSent) res.writeHead(400);
			res.end();
		}
	});
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
	const server = previewServer({
		root: resolve(process.argv[2] ?? 'build'),
		upstream: process.env.NGINX_UPSTREAM ? new URL(process.env.NGINX_UPSTREAM) : undefined
	});
	server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1');
}
