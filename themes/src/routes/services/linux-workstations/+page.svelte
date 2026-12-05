<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Seo from '$lib/components/Seo.svelte';
	import ContactBand from '$lib/components/ContactBand.svelte';
	import WorkstationDemo from '$lib/components/WorkstationDemo.svelte';

	type Example = { item: string; result: string };
</script>

<Seo
	title={t('services.linux.title')}
	description={t('services.linux.metaDescription')}
	image="/images/og/linux.jpg"
	jsonLd={{
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: t('services.linux.title'),
		description: t('services.linux.metaDescription'),
		serviceType: 'Linux workstation migration',
		url: 'https://webdeploy.it/services/linux-workstations',
		provider: { '@type': 'Organization', name: 'WEBDEPLOY S.R.L.', url: 'https://webdeploy.it' }
	}}
/>

<div class="services-page service-editorial service-detail service-detail--linux">
	<section class="home-service home-service--art-right linux-intro" aria-labelledby="linux-title">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<a href="/services" class="back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<h1 id="linux-title" class="section-title">{t('services.linux.title')}</h1>
				<p class="home-service__subtitle linux-intro__subtitle">{t('services.linux.subtitle')}</p>
				<p class="section-lead">{t('services.linux.description')}</p>
			</div>
			<figure class="home-service__art">
				<div class="design-art-stage design-art-stage--linux">
					<img
						src="/design-art/linux.webp"
						alt=""
						width="700"
						height="700"
						fetchpriority="high"
						decoding="async"
					/>
				</div>
			</figure>
		</div>
	</section>

	<section class="home-service home-service--art-left" aria-labelledby="linux-inventory">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<h2 id="linux-inventory">{t('services.linux.inventory.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.inventory.subtitle')}</p>
				<p class="section-lead">{t('services.linux.inventory.body')}</p>
			</div>
			<figure class="home-service__art inventory">
				<figcaption class="inventory__label">{t('services.linux.inventory.examplesLabel')}</figcaption>
				<dl class="inventory__list">
					{#each tObj<Example[]>('services.linux.inventory.examples') ?? [] as row (row.item)}
						<div class="inventory__row">
							<dt>{row.item}</dt>
							<dd>{row.result}</dd>
						</div>
					{/each}
				</dl>
				<p class="inventory__note">{t('services.linux.inventory.examplesNote')}</p>
			</figure>
		</div>
	</section>

	<section class="home-section linux-band" aria-labelledby="linux-testing">
		<div class="page-container linux-band__layout">
			<div>
				<h2 id="linux-testing" class="section-title">{t('services.linux.testing.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.testing.subtitle')}</p>
				<p class="section-lead">{t('services.linux.testing.body')}</p>
			</div>
			<ul class="section-points">
				{#each tObj<string[]>('services.linux.testing.points') ?? [] as point}
					<li>{point}</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="home-service home-service--art-right" aria-labelledby="linux-test-machine">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<h2 id="linux-test-machine">{t('services.linux.testMachine.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.testMachine.subtitle')}</p>
				<p class="section-lead">{t('services.linux.testMachine.body')}</p>
			</div>
			<figure class="home-service__art">
				<WorkstationDemo />
				<figcaption class="home-service__credit">{t('services.linux.testMachine.imageCaption')}</figcaption>
			</figure>
		</div>
	</section>

	<section class="home-service home-service--art-left" aria-labelledby="linux-support">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<h2 id="linux-support">{t('services.linux.support.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.support.subtitle')}</p>
				<p class="section-lead">{t('services.linux.support.body')}</p>
				<a href="https://inwd.org" class="btn-action">
					{t('services.linux.support.link')} <span aria-hidden="true">↗</span>
				</a>
			</div>
			<figure class="home-service__art">
				<img
					class="home-service__image home-service__image--icon"
					src="/inwd-art/trunk-rack.webp"
					alt={t('services.linux.support.imageAlt')}
					width="1254"
					height="1254"
					loading="lazy"
					decoding="async"
				/>
			</figure>
		</div>
	</section>

	<ContactBand />
</div>
