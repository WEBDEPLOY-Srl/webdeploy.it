<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import ContactBand from '$lib/components/ContactBand.svelte';
	import ToolTiles from '$lib/components/ToolTiles.svelte';
</script>

<Seo
	title={t('services.consulting.title')}
	description={t('services.consulting.metaDescription')}
	image="/images/og/consulting.jpg"
	jsonLd={{
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: t('services.consulting.title'),
		description: t('services.consulting.metaDescription'),
		serviceType: 'Open source consulting',
		url: 'https://webdeploy.it/services/consulting',
		provider: { '@type': 'Organization', name: 'WEBDEPLOY S.R.L.', url: 'https://webdeploy.it' }
	}}
/>

<div class="services-page">
	<section class="home-service home-service--art-right" aria-labelledby="consulting-title">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<a href="/services" class="section-eyebrow back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<h1 id="consulting-title">{t('services.consulting.title')}</h1>
				<p class="home-service__subtitle">{t('services.consulting.subtitle')}</p>
				<ul class="section-points">
					{#each tObj<string[]>('services.consulting.items') ?? [] as item}
						<li>{item}</li>
					{/each}
				</ul>
			</div>
			<figure class="home-service__art">
				<ToolTiles label={t('services.cards.consulting.toolsLabel')} />
			</figure>
		</div>
	</section>

	<ContactBand />
</div>

<style>
	.services-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}

	.back-link {
		display: inline-flex;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
		text-decoration: none;
	}

	.back-link:hover {
		color: white;
	}

	h1 {
		margin: 0;
		color: white;
		font-family: var(--font-display);
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-weight: 400;
		line-height: 1.05;
		text-transform: uppercase;
	}
</style>
