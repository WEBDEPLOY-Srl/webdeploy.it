<script lang="ts">
	import { onMount } from 'svelte';
	import { logAnimation } from '$lib/utils/logger';
	import type { createWorkshopScene } from './workshop-leaves';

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
				scene = createWorkshopScene(canvas, image);
				if (!scene) finish();
			} catch {
				logAnimation.log('Workshop painting using the static image');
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

<div class="opening__painting" bind:this={container}>
	<img bind:this={image} src="/images/daylight-workshop.webp" width="1500" height="1000"
		alt="Sunlight falls across a leafy workshop where a developer takes coffee with a robot." fetchpriority="high" />
	<canvas bind:this={canvas} aria-hidden="true" hidden></canvas>
</div>

<style>
	.opening__painting {
		position: absolute;
		right: 1%;
		bottom: 1.5%;
		width: 72%;
		height: 78%;
		pointer-events: none;
	}
	img, canvas {
		width: 100%;
		height: 100%;
		object-fit: contain;
		object-position: 55% bottom;
	}
	img {
		display: block;
	}
	canvas {
		position: absolute;
		inset: 0;
	}
	@media (max-width: 50rem) {
		img, canvas { object-position: center; }
		.opening__painting {
			position: relative;
			inset: auto;
			width: calc(100% + 1.2rem);
			height: clamp(12rem, 32svh, 21rem);
			margin: 1rem -.6rem .7rem;
		}
	}
</style>
