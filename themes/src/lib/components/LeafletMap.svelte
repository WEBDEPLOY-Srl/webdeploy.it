<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { logMap } from '$lib/utils/logger';
	import { t } from '$lib/i18n';
	import type { Map as LeafletMapInstance, Marker } from 'leaflet';

	let mapContainer = $state<HTMLDivElement | null>(null);
	let isLoading = $state(true);
	let hasError = $state(false);
	let marker = $state.raw<Marker | null>(null);

	function popupContent(): string {
		return `
			<div class="font-mono text-sm">
				<strong>WEBDEPLOY S.R.L.</strong><br>
				Via Puccini, 15<br>
				${t('contacts.map.popupCity')}
			</div>
		`;
	}

	// The popup HTML is built outside Svelte's template, so refresh it when the locale changes.
	$effect(() => {
		const content = popupContent();
		marker?.setPopupContent(content);
	});

	onMount(() => {
		if (!browser) return;

		let map: LeafletMapInstance | null = null;
		let destroyed = false;
		logMap.log('Initializing map...');

		void (async () => {
			try {
				const L = await import('leaflet');
				await import('leaflet/dist/leaflet.css');
				if (destroyed || !mapContainer) return;

				const tileURL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
				const webdeployCoordinates: [number, number] = [44.794906009886205, 10.339969612796434];

				map = L.map(mapContainer);
				map.setView(webdeployCoordinates, 13);

				L.tileLayer(tileURL, {
					maxZoom: 19,
					attribution:
						'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				}).addTo(map);

				const customIcon = L.divIcon({
					className: 'custom-marker',
					html: '<span class="map-marker__pin"><span class="pixel-icon pixel-icon-map-pin" aria-hidden="true"></span></span>',
					iconSize: [32, 32],
					iconAnchor: [16, 32]
				});

				marker = L.marker(webdeployCoordinates, { icon: customIcon, title: 'WEBDEPLOY S.R.L.' })
					.addTo(map)
					.bindPopup(popupContent());

				isLoading = false;
				logMap.log('Map initialized successfully');
			} catch (error) {
				if (destroyed) return;
				map?.remove();
				map = null;
				logMap.error('Failed to initialize map:', error);
				isLoading = false;
				hasError = true;
			}
		})();

		return () => {
			destroyed = true;
			map?.remove();
			logMap.log('Map destroyed');
		};
	});
</script>

<div class="map-module">
	{#if isLoading}
		<div class="map-module__state" role="status" aria-live="polite">
			<span class="map-module__loading-mark" aria-hidden="true"></span>
			<p>{t('contacts.map.loading')}</p>
		</div>
	{/if}

	{#if hasError}
		<div class="map-module__state" role="status">
			<p class="map-module__error-title">{t('contacts.map.error')}</p>
			<p>{t('contacts.address')}</p>
		</div>
	{/if}

	<div
		bind:this={mapContainer}
		class="map-module__canvas"
		class:invisible={isLoading || hasError}
		aria-label={t('contacts.business.location')}
	></div>
</div>

<style>
	.map-module {
		position: relative;
		width: 100%;
		height: clamp(22rem, 45vw, 38rem);
		background: var(--color-surface-dark, #f4f7f5);
		color: var(--color-text-heading, #172d40);
		font-family: var(--font-sans);
	}

	.map-module__canvas {
		width: 100%;
		height: 100%;
	}

	.map-module__state {
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 1.5rem;
		background: var(--color-surface-dark, #f4f7f5);
		text-align: center;
	}

	.map-module__state p {
		max-width: 35rem;
		margin: 0;
		color: var(--color-text-body, #435a68);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.map-module__state .map-module__error-title {
		color: var(--color-text-heading, #172d40);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: 1.7rem;
		font-weight: 600;
		line-height: 1.1;
	}

	.map-module__loading-mark {
		width: 1.1rem;
		height: 1.1rem;
		border: 2px solid var(--color-primary, #934844);
		border-right-color: transparent;
		animation: map-turn 800ms linear infinite;
	}

	:global(.map-marker__pin) {
		display: inline-flex;
		width: 2rem;
		height: 2rem;
		align-items: center;
		justify-content: center;
		border: 1px solid #fff;
		background: var(--color-primary, #934844);
		box-shadow: 2px 2px 0 rgb(23 45 64 / 35%);
		color: #fff;
	}

	:global(.custom-marker) {
		border: none;
		background: transparent;
	}

	:global(.leaflet-popup-content-wrapper) {
		border: 1px solid var(--color-border-default, #dce3e0);
		border-radius: 2px;
		background: #fff;
		box-shadow: 0 0.35rem 1.2rem rgb(23 45 64 / 14%);
		color: var(--color-text-heading, #172d40);
	}

	:global(.leaflet-popup-content) {
		margin: 0.9rem 1rem;
		font-family: var(--font-sans);
		font-size: 0.8rem;
		line-height: 1.6;
	}

	:global(.leaflet-popup-content strong) {
		font-weight: 650;
	}

	:global(.leaflet-popup-tip) {
		background: #fff;
	}

	:global(.leaflet-popup-close-button) {
		color: var(--color-text-heading, #172d40) !important;
	}

	:global(.leaflet-control-attribution) {
		background: rgb(255 255 255 / 90%) !important;
		color: #435a68 !important;
		font-family: var(--font-sans);
		font-size: 0.65rem !important;
	}

	:global(.leaflet-control-attribution a) {
		color: var(--color-primary, #934844) !important;
	}

	@keyframes map-turn {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.map-module__loading-mark {
			animation: none;
			border-right-color: var(--color-primary, #934844);
		}
	}
</style>
