<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';

	const groups = [
		{ key: 'coreBeliefs', items: ['openSource', 'workLife'], band: false },
		{ key: 'techPhilosophy', items: ['quality', 'docs', 'tools', 'community'], band: true },
		{ key: 'howWeWork', items: ['purpose', 'iterative', 'learning', 'growth'], band: false }
	];
</script>

<Seo title={t('manifesto.title')} description={t('manifesto.metaDescription')} />

<div class="manifesto-page">
	<section class="manifesto-intro" aria-labelledby="manifesto-title">
		<div class="manifesto-container manifesto-intro__layout">
			<div class="manifesto-intro__copy">
				<h1 id="manifesto-title">{t('manifesto.title')}</h1>
			</div>
			<figure class="manifesto-intro__photo">
				<img
					src="/images/elvebakken-bru-oslo-900.webp"
					srcset="/images/elvebakken-bru-oslo-480.webp 480w, /images/elvebakken-bru-oslo-900.webp 900w"
					sizes="(max-width: 38rem) 24rem, (max-width: 54rem) 42vw, 34rem"
					alt="A snow-covered footbridge beside a brick building at night."
					width="900"
					height="1200"
					decoding="async"
					fetchpriority="high"
				/>
				<figcaption>Elvebakken bru, Oslo</figcaption>
			</figure>
		</div>
	</section>

	{#each groups as group (group.key)}
		<section
			class="manifesto-group"
			class:manifesto-group--band={group.band}
			aria-labelledby="manifesto-{group.key}"
		>
			<div class="manifesto-container manifesto-group__layout">
				<h2 id="manifesto-{group.key}">{t(`manifesto.${group.key}`)}</h2>
				<div class="manifesto-items">
					{#each group.items as key (key)}
						<article class="manifesto-item">
							<h3>{t(`manifesto.${key}.title`)}</h3>
							<p class="manifesto-item__description">{t(`manifesto.${key}.description`)}</p>
							{#if key === 'workLife'}
								<ul>
									{#each tObj<string[]>('manifesto.workLife.items') ?? [] as item}
										<li>{item}</li>
									{/each}
								</ul>
								<p class="manifesto-item__note">{t('manifesto.workLife.note')}</p>
							{/if}
						</article>
					{/each}
				</div>
			</div>
		</section>
	{/each}

	<section class="manifesto-contact" aria-labelledby="manifesto-contact-title">
		<div class="manifesto-container manifesto-contact__inner">
			<div>
				<h2 id="manifesto-contact-title">{t('manifesto.cta')}</h2>
				<p>{t('manifesto.ctaDescription')}</p>
			</div>
			<a href="mailto:info@webdeploy.it?subject=Open%20source%20project">{t('manifesto.getInTouch')}</a>
		</div>
	</section>
</div>

<style>
	.manifesto-page {
		--editorial-paper: #fbfaf6;
		--editorial-soft: #f0efe8;
		--editorial-ink: #172d40;
		--editorial-muted: #4b5f6c;
		--editorial-rule: #dfe2dd;
		--editorial-accent: #934844;
		background: var(--editorial-paper);
		color: var(--editorial-ink);
		font-family: var(--font-sans);
	}

	.manifesto-container {
		width: min(100% - 3rem, 76rem);
		margin-inline: auto;
	}

	.manifesto-intro {
		border-bottom: 1px solid var(--editorial-rule);
	}

	.manifesto-intro__layout {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(20rem, 1.1fr);
		align-items: center;
		gap: clamp(2rem, 6vw, 6rem);
		min-height: 27rem;
		padding-block: clamp(3.5rem, 8vw, 7rem);
	}

	.manifesto-intro__copy {
		position: relative;
		z-index: 1;
	}

	.manifesto-intro h1 {
		max-width: 10ch;
		margin: 0;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(4rem, 8.4vw, 7.25rem);
		font-weight: 500;
		letter-spacing: -0.055em;
		line-height: 0.86;
		text-wrap: balance;
	}

	.manifesto-intro__photo {
		width: min(100%, 34rem);
		margin: 0;
		justify-self: end;
	}

	.manifesto-intro__photo img {
		display: block;
		width: 100%;
		height: auto;
	}

	.manifesto-intro__photo figcaption {
		margin-top: 0.55rem;
		color: var(--editorial-muted);
		font-size: 0.78rem;
		line-height: 1.45;
	}

	.manifesto-group {
		padding-block: clamp(3.75rem, 7vw, 6.5rem);
	}

	.manifesto-group--band {
		border-block: 1px solid var(--editorial-rule);
		background: var(--editorial-soft);
	}

	.manifesto-group__layout {
		display: grid;
		grid-template-columns: minmax(12rem, 0.7fr) minmax(0, 1.5fr);
		align-items: start;
		gap: clamp(2rem, 6vw, 6rem);
	}

	.manifesto-group h2 {
		max-width: 8ch;
		margin: 0;
		color: var(--editorial-accent);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(2.4rem, 4vw, 3.75rem);
		font-weight: 500;
		letter-spacing: -0.035em;
		line-height: 0.98;
	}

	.manifesto-items {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: clamp(1.5rem, 4vw, 3.5rem);
	}

	.manifesto-item {
		padding-block: 1.35rem 2rem;
		border-top: 1px solid var(--editorial-rule);
	}

	.manifesto-item h3 {
		margin: 0;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(1.75rem, 2.6vw, 2.35rem);
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.05;
		text-wrap: pretty;
	}

	.manifesto-item__description {
		margin: 0.85rem 0 0;
		color: var(--editorial-muted);
		font-size: 0.96rem;
		line-height: 1.72;
	}

	.manifesto-item ul {
		display: grid;
		gap: 0.75rem;
		margin: 1rem 0 0;
		padding-left: 1.2rem;
		color: var(--editorial-muted);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.manifesto-item li::marker {
		color: var(--editorial-accent);
	}

	.manifesto-item__note {
		margin: 1.1rem 0 0;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: 1.45rem;
		font-style: italic;
		line-height: 1.3;
	}

	.manifesto-contact {
		padding-block: clamp(3rem, 7vw, 5.5rem);
		background: var(--editorial-ink);
		color: var(--editorial-paper);
	}

	.manifesto-contact__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
	}

	.manifesto-contact h2 {
		max-width: 30ch;
		margin: 0;
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(2rem, 4.5vw, 3.75rem);
		font-weight: 500;
		letter-spacing: -0.025em;
		line-height: 1;
	}

	.manifesto-contact p {
		max-width: 54ch;
		margin: 1rem 0 0;
		color: var(--editorial-paper);
		line-height: 1.6;
	}

	.manifesto-contact a {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
		padding: 0.75rem 1.25rem;
		border: 1px solid #d5b5a9;
		color: var(--editorial-paper);
		font-size: 0.92rem;
		font-weight: 600;
		text-decoration: none;
		transition: background-color 160ms ease, color 160ms ease;
	}

	.manifesto-contact a:hover {
		background: var(--editorial-paper);
		color: var(--editorial-ink);
	}

	.manifesto-contact a:focus-visible {
		outline: 3px solid #e7b19e;
		outline-offset: 0.25rem;
	}

	@media (max-width: 54rem) {
		.manifesto-container {
			width: min(100% - 2rem, 76rem);
		}

		.manifesto-intro__layout {
			grid-template-columns: minmax(0, 1fr) minmax(12rem, 0.85fr);
			gap: 1.5rem;
			min-height: 0;
		}

		.manifesto-intro__photo {
			width: min(100%, 24rem);
		}

		.manifesto-group__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.75rem;
		}

		.manifesto-group h2 {
			max-width: 100%;
		}
	}

	@media (max-width: 38rem) {
		.manifesto-intro__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.25rem;
			padding-block: 3.5rem 2.25rem;
		}

		.manifesto-intro h1 {
			font-size: clamp(3.75rem, 18vw, 5rem);
		}

		.manifesto-intro__photo {
			width: min(100%, 24rem);
			justify-self: center;
		}

		.manifesto-items {
			grid-template-columns: minmax(0, 1fr);
		}

		.manifesto-contact__inner {
			align-items: start;
			flex-direction: column;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.manifesto-contact a {
			transition: none;
		}
	}
</style>
