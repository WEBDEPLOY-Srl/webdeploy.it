// Built from the page files at build time, so a new page is listed without editing anything here.
const SITE = 'https://webdeploy.it';

// Reached from an email link, not meant to be found through search.
const EXCLUDED = new Set(['/early-access', '/early-access/confermato']);
// These indexable pages exist only in the night snapshot, not in SvelteKit routes.
const NIGHT_ONLY_INDEXABLE = ['/newsletter', '/security'];

export const prerender = true;

export function GET() {
	const pages = new Set(Object.keys(import.meta.glob('/src/routes/**/+page.svelte'))
		.map((file) => file.replace('/src/routes', '').replace(/\/\+page\.svelte$/, '') || '/')
		.filter((path) => !path.includes('[') && !EXCLUDED.has(path)));
	for (const path of NIGHT_ONLY_INDEXABLE) pages.add(path);

	const urls = [...pages]
		.sort()
		.map((path) => `\t<url>\n\t\t<loc>${SITE}${path === '/' ? '/' : path}</loc>\n\t</url>`)
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
