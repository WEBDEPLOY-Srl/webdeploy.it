<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import '$lib/service-editorial.css';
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

<div class="services-page service-editorial service-detail service-detail--consulting">
	<section class="home-service home-service--art-right consulting-intro" aria-labelledby="consulting-title">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<a href="/services" class="back-link">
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
			<figure class="home-service__art consulting-visual">
				<div class="design-art-stage design-art-stage--people">
					<img
						src="/design-art/people.webp"
						alt=""
						width="700"
						height="700"
						fetchpriority="high"
						decoding="async"
					/>
				</div>
				<ToolTiles label={t('services.cards.consulting.toolsLabel')} />
			</figure>
		</div>
	</section>

	<ContactBand />
</div>
