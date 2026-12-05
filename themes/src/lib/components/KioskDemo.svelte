<script lang="ts">
	import { tick } from 'svelte';
	import { t, tObj } from '$lib/i18n';

	type Mode = 'inwd' | 'windows';
	type View = 'home' | 'hours' | 'map' | 'events';

	const tiles = ['hours', 'map', 'events'] as const;

	let mode = $state<Mode>('inwd');
	let view = $state<View>('home');
	let clock = $state('');
	let progress = $state(0);
	let viewHeading = $state<HTMLHeadingElement>();
	let tileList = $state<HTMLDivElement>();

	// Set after mount so the prerendered page does not freeze a build-time clock.
	$effect(() => {
		const updateClock = () => {
			clock = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
		};
		updateClock();
		const timer = setInterval(updateClock, 15000);
		return () => clearInterval(timer);
	});

	// The Windows screen never finishes: it creeps to 100% and starts over.
	$effect(() => {
		if (mode !== 'windows') return;
		progress = 0;
		const timer = setInterval(() => {
			progress = progress >= 100 ? 0 : Math.min(100, progress + 1 + Math.floor(Math.random() * 3));
		}, 900);
		return () => clearInterval(timer);
	});

	function setMode(next: Mode) {
		mode = next;
		view = 'home';
	}

	async function showView(next: View) {
		const previous = view;
		view = next;
		await tick();
		if (next === 'home') {
			tileList?.querySelector<HTMLButtonElement>(`[data-view="${previous}"]`)?.focus({ preventScroll: true });
		} else {
			viewHeading?.focus({ preventScroll: true });
		}
	}
</script>

<div id="kiosk-demo" class="kiosk-demo" tabindex="-1" role="group" aria-label={t('totem.demo.label')}>
	<div class="kiosk-demo__device">
		<div class="kiosk-demo__screen" class:kiosk-demo__screen--windows={mode === 'windows'}>
			{#if mode === 'windows'}
				<div class="kiosk-demo__update" role="status">
					<span class="kiosk-demo__spinner" aria-hidden="true">
						{#each Array(5) as _, index (index)}
							<span style="--dot: {index}"></span>
						{/each}
					</span>
					<p class="kiosk-demo__update-title">{t('totem.demo.updating')}</p>
					<p class="kiosk-demo__update-title">{progress}{t('totem.demo.complete')}</p>
					<p class="kiosk-demo__update-note">{t('totem.demo.dontTurnOff')}</p>
				</div>
			{:else}
				<div class="kiosk-demo__app">
					<div class="kiosk-demo__status">
						<span>{t('totem.demo.brand')}</span>
						<span>{clock}</span>
					</div>

					{#if view === 'home'}
						<div class="kiosk-demo__body">
							<h2 class="kiosk-demo__title" bind:this={viewHeading} tabindex="-1">
								{t('totem.demo.welcome')}
							</h2>
							<p class="kiosk-demo__prompt">{t('totem.demo.prompt')}</p>
							<div class="kiosk-demo__tiles" bind:this={tileList}>
								{#each tiles as tile (tile)}
									<button type="button" class="kiosk-demo__tile" data-view={tile} onclick={() => showView(tile)}>
										<svg class="kiosk-demo__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
											{#if tile === 'hours'}
												<circle cx="12" cy="12" r="8.5" />
												<path d="M12 7v5l3.2 2" />
											{:else if tile === 'map'}
												<path d="M19 10.1c0 5-7 10.4-7 10.4S5 15.1 5 10.1a7 7 0 1 1 14 0Z" />
												<circle cx="12" cy="10" r="2.2" />
											{:else}
												<rect x="4.5" y="6" width="15" height="14" rx="1.5" />
												<path d="M8 3.8v4.4M16 3.8v4.4M4.5 10h15M8.5 13.5h2M13.5 13.5h2" />
											{/if}
										</svg>
										{t(`totem.demo.${tile}.title`)}
									</button>
								{/each}
							</div>
						</div>
					{:else}
						<div class="kiosk-demo__body">
							<button type="button" class="kiosk-demo__back" onclick={() => showView('home')}>
								<svg class="kiosk-demo__back-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
									<path d="M19 12H5M11 18l-6-6 6-6" />
								</svg>
								{t('totem.demo.back')}
							</button>
							<h2 class="kiosk-demo__title" bind:this={viewHeading} tabindex="-1">
								{t(`totem.demo.${view}.title`)}
							</h2>
							<ul class="kiosk-demo__list">
								{#each tObj<string[]>(`totem.demo.${view}.items`) ?? [] as item}
									<li>{item}</li>
								{/each}
							</ul>
						</div>
					{/if}

					<p class="kiosk-demo__footer">{t('totem.demo.footer')}</p>
				</div>
			{/if}
		</div>
		<img
			class="kiosk-demo__frame"
			src="/images/inwd-kiosk-frame.webp"
			alt=""
			aria-hidden="true"
			width="898"
			height="1752"
			fetchpriority="high"
			decoding="async"
		/>
	</div>
	<div class="kiosk-demo__switch" role="group" aria-label={t('totem.demo.switchLabel')}>
		<button type="button" aria-pressed={mode === 'windows'} onclick={() => setMode('windows')}>
			{t('totem.demo.windows')}
		</button>
		<button type="button" aria-pressed={mode === 'inwd'} onclick={() => setMode('inwd')}>
			{t('totem.demo.inwd')}
		</button>
	</div>
	<p class="kiosk-demo__caption">{t('totem.demo.caption')}</p>
</div>

<style>
	.kiosk-demo {
		display: grid;
		justify-items: center;
	}

	.kiosk-demo__caption {
		max-width: 22rem;
		margin: 1rem 0 0;
		color: var(--color-text-body);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.6;
		text-align: center;
	}

	.kiosk-demo__device {
		position: relative;
		width: min(100%, clamp(13.33rem, 36.9vh, 20.5rem));
		aspect-ratio: 898 / 1752;
		box-sizing: border-box;
		container-type: inline-size;
	}

	/* Matches the transparent screen opening in the frame image (x 176-725, y 88-1092 of
	   898x1752). The frame sits on top, so its bezel covers the screen edges. */
	.kiosk-demo__screen {
		position: absolute;
		top: 5.02%;
		left: 19.6%;
		width: 61.25%;
		height: 57.36%;
		overflow: hidden;
		background: var(--editorial-paper);
		box-shadow: 0 0.55rem 1.4rem rgba(33, 35, 30, 0.18);
		color: var(--editorial-ink);
		container-type: inline-size;
		font-family: var(--editorial-mono);
		transition: box-shadow 220ms ease-out;
	}

	.kiosk-demo__screen--windows {
		background: #10307a;
		box-shadow: 0 0.55rem 1.4rem rgba(19, 51, 113, 0.32);
		color: #fff;
	}

	.kiosk-demo__frame {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 0.55rem 0.9rem rgba(33, 35, 30, 0.18));
		pointer-events: none;
	}

	.kiosk-demo__app {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.kiosk-demo__status {
		display: flex;
		justify-content: space-between;
		padding: 4cqw 5cqw;
		border-bottom: 1px solid var(--editorial-rule);
		color: var(--editorial-accent);
		font-family: var(--editorial-mono);
		font-size: max(12px, 4.8cqw);
		font-weight: 700;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}

	.kiosk-demo__body {
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 6cqw 5cqw;
		scrollbar-color: var(--editorial-accent) transparent;
		scrollbar-width: thin;
	}

	.kiosk-demo__title {
		margin: 0;
		font-family: var(--editorial-display);
		font-size: clamp(1.35rem, 12cqw, 1.8rem);
		font-weight: 600;
		line-height: 0.98;
		text-wrap: balance;
	}

	.kiosk-demo__title:focus-visible {
		outline: 2px solid var(--editorial-accent);
		outline-offset: 3px;
	}

	.kiosk-demo__prompt {
		margin: 2cqw 0 0;
		color: var(--editorial-muted);
		font-family: var(--editorial-mono);
		font-size: max(12px, 5.2cqw);
		line-height: 1.45;
	}

	.kiosk-demo__tiles {
		display: grid;
		gap: 3cqw;
		margin-top: 6cqw;
	}

	.kiosk-demo__tile,
	.kiosk-demo__back {
		display: flex;
		gap: 4cqw;
		align-items: center;
		border: 1px solid var(--editorial-rule);
		background: var(--editorial-soft);
		color: var(--editorial-ink);
		font-family: var(--editorial-sans);
		font-size: max(12px, 5.4cqw);
		font-weight: 500;
		line-height: 1.25;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 160ms ease-out,
			border-color 160ms ease-out;
	}

	.kiosk-demo__tile {
		width: 100%;
		padding: max(10px, 4.5cqw);
	}

	.kiosk-demo__back {
		gap: 2.5cqw;
		margin-bottom: 5cqw;
		padding: max(8px, 3cqw) max(10px, 4cqw);
		font-size: max(12px, 4.8cqw);
	}

	.kiosk-demo__icon {
		width: clamp(1rem, 7cqw, 1.4rem);
		height: clamp(1rem, 7cqw, 1.4rem);
		flex: 0 0 auto;
		fill: none;
		stroke: var(--editorial-accent);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 1.6;
	}

	.kiosk-demo__back-icon {
		width: 1rem;
		height: 1rem;
		flex: 0 0 auto;
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-width: 1.6;
	}

	.kiosk-demo__tile:hover,
	.kiosk-demo__back:hover {
		border-color: var(--editorial-muted);
		background: var(--editorial-paper);
	}

	.kiosk-demo__tile:focus-visible,
	.kiosk-demo__back:focus-visible {
		outline: 2px solid var(--editorial-accent);
		outline-offset: 2px;
	}

	.kiosk-demo__list {
		display: grid;
		gap: max(10px, 4cqw);
		margin: 5cqw 0 0;
		padding: 0;
		list-style: none;
	}

	.kiosk-demo__list li {
		position: relative;
		padding-left: 4.5cqw;
		color: var(--editorial-muted);
		font-family: var(--editorial-mono);
		font-size: max(12px, 5.2cqw);
		line-height: 1.45;
	}

	.kiosk-demo__list li::before {
		position: absolute;
		top: 0.5em;
		left: 0;
		width: max(3px, 1.3cqw);
		height: max(3px, 1.3cqw);
		border-radius: 50%;
		background: var(--editorial-accent);
		content: '';
	}

	.kiosk-demo__footer {
		margin: auto 0 0;
		padding: 4cqw 5cqw;
		color: var(--editorial-muted);
		font-family: var(--editorial-mono);
		font-size: max(12px, 4.3cqw);
		line-height: 1.35;
	}

	.kiosk-demo__update {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 100%;
		padding: 8cqw;
		font-family: var(--editorial-mono);
		text-align: center;
	}

	.kiosk-demo__update-title {
		margin: 0;
		font-size: max(13px, 6.5cqw);
		line-height: 1.35;
	}

	.kiosk-demo__update-note {
		margin: 6cqw 0 0;
		font-size: max(12px, 5cqw);
		line-height: 1.4;
		color: rgba(255, 255, 255, 0.86);
	}

	.kiosk-demo__spinner {
		position: relative;
		width: 12cqw;
		height: 12cqw;
		margin-bottom: 8cqw;
	}

	.kiosk-demo__spinner span {
		position: absolute;
		inset: 0;
		animation: kiosk-demo-orbit 2.4s cubic-bezier(0.5, 0.1, 0.5, 0.9) infinite;
		animation-delay: calc(var(--dot) * -0.18s);
	}

	.kiosk-demo__spinner span::before {
		position: absolute;
		top: 0;
		left: 50%;
		width: 1.8cqw;
		height: 1.8cqw;
		border-radius: 50%;
		background: white;
		content: '';
	}

	@keyframes kiosk-demo-orbit {
		to {
			transform: rotate(360deg);
		}
	}

	.kiosk-demo__switch {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		width: min(100%, 20rem);
		margin-top: 1rem;
	}

	.kiosk-demo__switch button {
		min-height: 2.75rem;
		padding: 0.35rem 0.4rem;
		border: 1px solid var(--editorial-muted);
		background: var(--editorial-paper);
		color: var(--editorial-ink);
		font-family: var(--editorial-sans);
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 160ms ease-out,
			border-color 160ms ease-out,
			color 160ms ease-out;
	}

	.kiosk-demo__switch button[aria-pressed='true'] {
		border-color: var(--editorial-accent);
		background: var(--editorial-accent);
		color: #fff;
	}

	.kiosk-demo__switch button:hover {
		border-color: var(--editorial-accent);
	}

	.kiosk-demo__switch button:focus-visible {
		position: relative;
		z-index: 1;
		outline: 2px solid var(--editorial-accent);
		outline-offset: 2px;
	}

	@media (max-width: 40rem) and (orientation: portrait) {
		.kiosk-demo__device {
			width: min(100%, 19.5rem);
		}
	}

	@media (max-width: 24rem) {
		.kiosk-demo__screen {
			box-shadow: 0 0.35rem 1rem rgba(33, 35, 30, 0.17);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.kiosk-demo__spinner span,
		.kiosk-demo__tile,
		.kiosk-demo__back,
		.kiosk-demo__switch button {
			animation: none;
			transition: none;
		}

		.kiosk-demo__screen {
			transition: none;
		}
	}
</style>
