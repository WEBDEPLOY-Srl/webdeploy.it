// @ts-check
// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
import { element } from './dom.mjs';
import { loadVendor } from './vendor-load.mjs';
import { debug } from './logger.mjs';

const frame = element(document, '.contact-map', HTMLElement);
const canvas = element(frame, '.contact-map__canvas', HTMLElement);
const overlay = element(frame, '.contact-map__overlay', HTMLElement);
const message = element(frame, '.contact-map__message', HTMLElement);
let started = false;
async function initialize() {
	if (started) return;
	started = true;
	observer.disconnect();
	try {
		await Promise.all([
			loadVendor(new URL('../vendor/leaflet-1.9.4/dist/leaflet.js', import.meta.url), 'classic'),
			loadVendor(new URL('../vendor/leaflet-1.9.4/dist/leaflet.css', import.meta.url), 'stylesheet')
		]);
		const leaflet = window.L;
		if (!leaflet) throw new Error('Leaflet did not initialize');
		/** @type {[number,number]} */
		const point = [44.794906009886205, 10.339969612796434];
		const map = leaflet.map(canvas).setView(point, 13);
		const tiles = leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			// In the pixel theme a 256px tile fills 512px. The zoom offset keeps its geographic bounds.
			...(frame.hasAttribute('data-pixel-tiles') ? { tileSize: 512, zoomOffset: -1, minZoom: 1 } : {}),
			maxZoom: 19,
			attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		});
		let available = false;
		let failed = false;
		tiles.on('loading', () => {
			available = false;
			failed = false;
		});
		tiles.on('tileload', () => {
			available = true;
			message.textContent = '';
		});
		tiles.on('tileerror', () => {
			failed = true;
		});
		tiles.on('load', () => {
			if (failed && !available) message.textContent = frame.dataset.error ?? '';
		});
		tiles.addTo(map);
		const marker = document.createElement('div');
		marker.className = 'map-pin';
		const icon = document.createElement('span');
		icon.className = 'pixel-icon pixel-icon-map-pin';
		icon.setAttribute('aria-hidden', 'true');
		marker.append(icon);
		const popup = element(
			frame,
			'template',
			HTMLTemplateElement
		).content.firstElementChild?.cloneNode(true);
		if (!(popup instanceof HTMLElement)) throw new Error('Missing map popup');
		leaflet
			.marker(point, {
				title: 'WEBDEPLOY S.R.L.',
				icon: leaflet.divIcon({
					className: 'custom-marker',
					html: marker,
					iconSize: [32, 32],
					iconAnchor: [16, 32]
				})
			})
			.addTo(map)
			.bindPopup(popup);
		overlay.hidden = true;
		debug('Map', 'Initialized contact map');
	} catch {
		canvas.hidden = true;
		overlay.hidden = true;
		message.textContent = frame.dataset.error ?? '';
		debug('Map', 'Local map unavailable');
	}
}
const observer = new IntersectionObserver(
	(entries) => {
		if (entries.some((entry) => entry.isIntersecting)) void initialize();
	},
	{ rootMargin: '100px' }
);
observer.observe(frame);
frame.closest('section')?.addEventListener('focusin', () => {
	void initialize();
});
