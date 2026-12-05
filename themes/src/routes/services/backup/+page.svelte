<script lang="ts">
	import { t } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Seo from '$lib/components/Seo.svelte';
	import ContactBand from '$lib/components/ContactBand.svelte';

	const sections = ['encrypted', 'open', 'access', 'restore'] as const;
</script>

<Seo
	title={t('services.backup.title')}
	description={t('services.backup.metaDescription')}
	image="/images/og/backup.jpg"
	jsonLd={{
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: t('services.backup.title'),
		description: t('services.backup.metaDescription'),
		serviceType: 'Encrypted backup',
		url: 'https://webdeploy.it/services/backup',
		provider: { '@type': 'Organization', name: 'WEBDEPLOY S.R.L.', url: 'https://webdeploy.it' }
	}}
/>

<div class="services-page service-editorial service-detail service-detail--backup">
	<section class="home-service home-service--art-right" aria-labelledby="backup-title">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<a href="/services" class="back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<h1 id="backup-title" class="section-title">{t('services.backup.title')}</h1>
				<p class="home-service__subtitle">{t('services.backup.subtitle')}</p>
				<p class="section-lead">{t('services.backup.description')}</p>
			</div>
			<figure class="home-service__art backup-art-stack">
				<div class="design-art-stage design-art-stage--data-archive">
					<img
						src="/design-art/data-archive.webp"
						alt=""
						width="700"
						height="700"
						fetchpriority="high"
						decoding="async"
					/>
				</div>
				<div class="backup-logo-credit">
					<img
						src="/images/borgbackup-logo.svg"
						alt={t('services.backup.imageAlt')}
						width="320"
						height="133"
						decoding="async"
					/>
					<p class="home-service__credit">
						{t('services.backup.imageCredit')}
						<a href="/images/borgbackup-logo-LICENSE.txt">{t('services.backup.licenceLink')}</a>
					</p>
				</div>
			</figure>
		</div>
	</section>

	<section class="home-section backup-band">
		<div class="page-container backup-grid">
			{#each sections as key (key)}
				<div class="backup-item">
					<h2 id="backup-{key}">{t(`services.backup.sections.${key}.title`)}</h2>
					<p class="home-service__subtitle">{t(`services.backup.sections.${key}.subtitle`)}</p>
					<p class="section-lead">{t(`services.backup.sections.${key}.body`)}</p>
				</div>
			{/each}
		</div>
	</section>

	<section class="home-service home-service--art-left" aria-labelledby="backup-inwd">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<h2 id="backup-inwd">{t('services.backup.inwd.title')}</h2>
				<p class="section-lead">{t('services.backup.inwd.body')}</p>
				<a href="https://inwd.org" class="btn-action">
					{t('services.backup.inwd.cta')} <span aria-hidden="true">↗</span>
				</a>
			</div>
			<figure class="home-service__art">
				<div class="design-art-stage design-art-stage--managed-host">
					<img
						src="/design-art/managed-host.webp"
						alt={t('services.linux.imageAlt')}
						width="700"
						height="568"
						loading="lazy"
						decoding="async"
					/>
				</div>
			</figure>
		</div>
	</section>

	<ContactBand />
</div>
