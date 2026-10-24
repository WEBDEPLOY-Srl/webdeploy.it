<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import { createTuxBreakoutScene, type TuxBreakoutScene } from '$lib/three/tuxBreakout';

	let host: HTMLDivElement;
	let scene: TuxBreakoutScene | undefined;
	let status = $state<'idle' | 'playing' | 'finished' | 'unsupported'>('idle');
	let reducedMotion = $state(false);

	function play() {
		if (!scene) return;
		status = 'playing';
		scene.play();
	}

	onMount(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let destroyed = false;
		let loading = false;

		// three.js is only fetched once the stage scrolls into view.
		const observer = new IntersectionObserver(
			async ([entry]) => {
				if (!entry.isIntersecting) {
					scene?.pause();
					return;
				}
				if (scene) {
					scene.resume();
					return;
				}
				if (loading) return;
				loading = true;
				try {
					const created = await createTuxBreakoutScene(host, {
						onFinish: () => (status = 'finished')
					});
					if (destroyed) {
						created.dispose();
						return;
					}
					scene = created;
				} catch {
					status = 'unsupported';
					observer.disconnect();
					return;
				}
				if (reducedMotion) {
					scene.showStill();
					status = 'finished';
				} else {
					play();
				}
			},
			{ threshold: 0.35 }
		);
		observer.observe(host);

		return () => {
			destroyed = true;
			observer.disconnect();
			scene?.dispose();
		};
	});
</script>

<div class="tux-stage">
	<div class="tux-stage__canvas" bind:this={host} role="img" aria-label={t('home.tux.canvasLabel')}>
		{#if status === 'unsupported'}
			<img class="tux-stage__fallback" src="/tux.svg" alt="" width="216" height="256" loading="lazy" />
		{/if}
	</div>
	{#if status === 'finished'}
		<button type="button" class="tux-stage__replay" onclick={play}>
			{reducedMotion ? t('home.tux.play') : t('home.tux.replay')}
		</button>
	{/if}
</div>

<style>
	.tux-stage {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border: 1px solid rgba(0, 240, 255, 0.32);
		background:
			radial-gradient(ellipse at 50% 30%, rgba(255, 0, 255, 0.12), transparent 60%),
			var(--color-background-dark);
	}

	.tux-stage__canvas {
		position: absolute;
		inset: 0;
	}

	.tux-stage__canvas :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.tux-stage__fallback {
		position: absolute;
		inset: 0;
		width: auto;
		height: 70%;
		margin: auto;
	}

	.tux-stage__replay {
		position: absolute;
		right: 0.75rem;
		bottom: 0.75rem;
		min-height: 2.75rem;
		padding: 0.5rem 1rem;
		border: 1px solid var(--color-primary);
		background: rgba(5, 10, 16, 0.85);
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		cursor: pointer;
	}

	.tux-stage__replay:hover {
		background: var(--color-primary);
		color: var(--color-background-dark);
	}

	.tux-stage__replay:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 3px;
	}
</style>
