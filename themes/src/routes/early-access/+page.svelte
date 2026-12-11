<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import EarlyAccessForm from '$lib/components/EarlyAccessForm.svelte';
	import { onMount } from 'svelte';
	import { initGoogleAds } from '$lib/utils/googleAds';
	import { trackMetaEvent } from '$lib/utils/metaPixel';

	// On landing: capture the GCLID (Google) into a first-party cookie, and fire
	// the Meta ViewContent event. Both no-op until configured / consented.
	onMount(() => {
		initGoogleAds();
		trackMetaEvent('ViewContent', { content_name: 'early-access', content_category: 'lead-magnet' });
	});
</script>

<Seo title={t('earlyAccess.title')} description={t('earlyAccess.metaDescription')} />

<div class="utility-page early-access-page">
	<section class="early-access-hero" aria-labelledby="early-access-title">
		<div class="early-access-wrap early-access-hero__layout">
			<div class="early-access-hero__copy">
				<p class="early-access-kicker">
					<span class="early-access-kicker__pixels" aria-hidden="true"><i></i><i></i><i></i></span>
					NIS2 / CRA
				</p>
				<h1 id="early-access-title">{t('earlyAccess.title')}</h1>
				<p class="early-access-hero__lead">{t('earlyAccess.subtitle')}</p>
			</div>
			<figure class="early-access-hero__art" aria-hidden="true">
				<img src="/design-art/people.webp" alt="" width="700" height="700" />
			</figure>
		</div>
	</section>

	<section class="early-access-content" aria-label={t('earlyAccess.benefitsTitle')}>
		<div class="early-access-wrap early-access-content__layout">
			<aside class="early-access-benefits">
				<h2>{t('earlyAccess.benefitsTitle')}</h2>
				<ul>
					{#each tObj<string[]>('earlyAccess.benefits') ?? [] as benefit}
						<li><span class="early-access-benefits__pixel" aria-hidden="true"></span>{benefit}</li>
					{/each}
				</ul>
			</aside>
			<div class="early-access-form-panel">
				<EarlyAccessForm />
			</div>
		</div>
	</section>
</div>

<style>
	.early-access-page {
		--ea-accent: var(--color-primary, #934844);
		--ea-ink: var(--color-text-heading, #172d40);
		--ea-muted: var(--color-text-body, #435a68);
		--ea-rule: var(--color-border-default, #dce3e0);
		--ea-paper: var(--color-background-dark, #fff);
		--ea-soft: var(--color-surface-dark, #f4f7f5);
		color: var(--ea-ink);
		font-family: var(--font-sans);
	}

	.early-access-wrap {
		width: min(100% - 2.5rem, 78rem);
		margin-inline: auto;
	}

	.early-access-hero {
		padding: clamp(4.5rem, 8vw, 7rem) 0 clamp(2.75rem, 5vw, 4rem);
	}

	.early-access-hero__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(13rem, 0.5fr);
		align-items: center;
		gap: clamp(2rem, 7vw, 7rem);
	}

	.early-access-hero__copy {
		max-width: 53rem;
	}

	.early-access-kicker {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin: 0 0 1rem;
		color: var(--ea-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.early-access-kicker__pixels {
		display: flex;
		align-items: end;
		gap: 0.15rem;
		height: 0.75rem;
	}

	.early-access-kicker__pixels i {
		display: block;
		width: 0.22rem;
		background: var(--ea-accent);
	}

	.early-access-kicker__pixels i:nth-child(1) {
		height: 0.35rem;
	}

	.early-access-kicker__pixels i:nth-child(2) {
		height: 0.75rem;
	}

	.early-access-kicker__pixels i:nth-child(3) {
		height: 0.5rem;
	}

	.early-access-hero h1 {
		max-width: 11ch;
		margin: 0;
		color: var(--ea-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(3.6rem, 7vw, 6.1rem);
		font-weight: 600;
		letter-spacing: -0.052em;
		line-height: 0.86;
		text-wrap: balance;
	}

	.early-access-hero__lead {
		max-width: 40rem;
		margin: 1.5rem 0 0;
		color: var(--ea-muted);
		font-size: clamp(1.05rem, 1.5vw, 1.2rem);
		line-height: 1.7;
	}

	.early-access-hero__art {
		width: min(100%, 18rem);
		margin: 0 auto;
	}

	.early-access-hero__art img {
		display: block;
		width: 100%;
		height: auto;
	}

	.early-access-content {
		padding: clamp(2rem, 4vw, 3rem) 0 clamp(4rem, 7vw, 6rem);
		border-top: 1px solid var(--ea-rule);
	}

	.early-access-content__layout {
		display: grid;
		grid-template-columns: minmax(15rem, 0.72fr) minmax(0, 1.28fr);
		align-items: start;
		gap: clamp(2rem, 5vw, 5rem);
	}

	.early-access-benefits {
		padding: 0 clamp(1.5rem, 3vw, 2.5rem) 0 0;
	}

	.early-access-benefits h2 {
		margin: 0 0 1.5rem;
		color: var(--ea-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(2.1rem, 3vw, 2.8rem);
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1;
	}

	.early-access-benefits ul {
		display: grid;
		gap: 1.2rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.early-access-benefits li {
		display: grid;
		grid-template-columns: 0.55rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.85rem;
		color: var(--ea-muted);
		font-size: 0.94rem;
		line-height: 1.65;
	}

	.early-access-benefits__pixel {
		width: 0.45rem;
		height: 0.45rem;
		background: var(--ea-accent);
		box-shadow: 0.2rem 0.2rem 0 #d1ad75;
	}

	.early-access-form-panel {
		min-width: 0;
		padding: clamp(1.25rem, 3vw, 2.5rem);
		border: 1px solid var(--ea-rule);
		background: var(--ea-paper);
		box-shadow: 0.45rem 0.45rem 0 var(--ea-soft);
	}

	@media (max-width: 48rem) {
		.early-access-wrap {
			width: min(100% - 2rem, 38rem);
		}

		.early-access-hero__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}

		.early-access-hero__art {
			width: min(100%, 14rem);
			margin: 0 0 0 auto;
		}

		.early-access-content__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 2.25rem;
		}

		.early-access-benefits {
			padding: 0;
		}
	}
</style>
