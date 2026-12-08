<script lang="ts">
	import { onMount } from 'svelte';
	import { logAnimation } from '$lib/utils/logger';
	import type { createWorkshopScene } from './workshop-leaves';

	const photo = '/images/lago-santo-parmense-1120.webp';
	const sources = [640, 1120, 1600].map(width => `/images/lago-santo-parmense-${width}.webp ${width}w`).join(', ');
	const sizes = '(max-width: 50rem) 90vw, (max-width: 100rem) 60vw, 60rem';

	let container: HTMLDivElement;
	let image: HTMLImageElement;
	let canvas: HTMLCanvasElement;

	onMount(() => {
		if (typeof WebGL2RenderingContext === 'undefined') return;

		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		let scene: ReturnType<typeof createWorkshopScene> = null;
		let frame = 0;
		let visible = false;
		let decoded = false;
		let firstPaint = false;
		let loading = false;
		let suspended = false;
		let finished = false;
		let width = 0;
		let height = 0;
		let needsResize = true;

		function active() {
			return !finished && decoded && visible && !motion.matches && !document.hidden &&
				!suspended && width > 0 && height > 0;
		}

		function cancelFrame() {
			cancelAnimationFrame(frame);
			frame = 0;
		}

		function update() {
			if (motion.matches) canvas.hidden = true;
			if (!active()) cancelFrame();
			else if (!frame && !loading) frame = requestAnimationFrame(paint);
		}

		async function loadScene() {
			loading = true;
			try {
				const { createWorkshopScene } = await import('./workshop-leaves');
				if (!active()) return;
				scene = createWorkshopScene(canvas, image.naturalWidth / image.naturalHeight);
				if (!scene) finish();
			} catch {
				logAnimation.log('Homepage leaves using the static photo');
				finish();
			} finally {
				loading = false;
				if (!finished) update();
			}
		}

		function paint(time: number) {
			frame = 0;
			if (!active()) return;

			// Give the decoded, high-priority image a paint before importing WebGL.
			if (!firstPaint) {
				firstPaint = true;
			} else if (!scene) {
				void loadScene();
				return;
			} else {
				try {
					if (needsResize) {
						scene.resize(width, height);
						needsResize = false;
					}
					scene.render(time);
					canvas.hidden = false;
				} catch {
					finish();
					return;
				}
			}
			update();
		}

		const resize = new ResizeObserver(([entry]) => {
			({ width, height } = entry.contentRect);
			needsResize = true;
			update();
		});
		const intersection = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting && entry.intersectionRatio >= 0.001;
			update();
		}, { threshold: 0.001 });

		function observe() {
			resize.observe(container);
			intersection.observe(container);
			motion.addEventListener('change', update);
			document.addEventListener('visibilitychange', update);
			canvas.addEventListener('webglcontextlost', finish);
		}

		function suspend() {
			suspended = true;
			visible = false;
			needsResize = true;
			cancelFrame();
			canvas.hidden = true;
			resize.disconnect();
			intersection.disconnect();
			motion.removeEventListener('change', update);
			document.removeEventListener('visibilitychange', update);
			canvas.removeEventListener('webglcontextlost', finish);
			scene?.dispose();
			scene = null;
		}

		function finish() {
			if (finished) return;
			finished = true;
			suspend();
			window.removeEventListener('pagehide', pageHide);
			window.removeEventListener('pageshow', pageShow);
		}

		function pageHide(event: PageTransitionEvent) {
			if (event.persisted) suspend();
			else finish();
		}

		function pageShow(event: PageTransitionEvent) {
			if (!event.persisted || finished) return;
			suspended = false;
			observe();
		}

		observe();
		window.addEventListener('pagehide', pageHide);
		window.addEventListener('pageshow', pageShow);
		void image.decode().then(() => {
			if (finished) return;
			decoded = true;
			update();
		}, finish);
		return finish;
	});
</script>

<svelte:head>
	<link rel="preload" as="image" imagesrcset={sources} imagesizes={sizes} fetchpriority="high" />
</svelte:head>

<figure class="opening__photo">
	<div class="opening__painting" bind:this={container}>
		<img bind:this={image} src={photo} srcset={sources} {sizes} width="1600" height="1200"
			alt="A person stands on a stone jetty facing the lake and its forested shore." fetchpriority="high" />
		<canvas bind:this={canvas} aria-hidden="true" hidden></canvas>
	</div>
	<figcaption>— Lago Santo Parmense.</figcaption>
</figure>

<style>
	.opening__photo {
		grid-area: photo;
		width: 100%;
		max-width: 60rem;
		margin: 0;
		justify-self: end;
	}
	.opening__painting {
		position: relative;
		aspect-ratio: 4 / 3;
		/* Use the original workshop illustration’s painted edge on both layers. */
		mask: url('/images/lake-watercolour-edge.png') center / 100% 100% no-repeat;
		pointer-events: none;
	}
	img, canvas {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	canvas {
		position: absolute;
		inset: 0;
	}
	canvas[hidden] { display: none; }
	figcaption {
		margin: .2rem 5% 0;
		text-align: end;
		color: #435a68;
		font: italic 500 clamp(1rem, 1.25vw, 1.2rem)/1.25 'Cormorant Garamond', Georgia, serif;
	}
</style>
