<script lang="ts">
	import { t } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Seo from '$lib/components/Seo.svelte';
	import backupRestoreImage from '../../../../../src/static/images/backup-restore.webp';

	const sections = ['encrypted', 'open', 'access', 'restore'] as const;
	const steps = ['archive', 'restore', 'check'] as const;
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
	<section class="home-service home-service--art-right backup-intro" aria-labelledby="backup-title">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<a href="/services" class="back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<h1 id="backup-title" class="section-title backup-title">
					{t('services.backup.promiseTitle')}
				</h1>
				<p class="home-service__subtitle">{t('services.backup.promiseSubtitle')}</p>
				<p class="section-lead">{t('services.backup.description')}</p>
				<div class="backup-actions">
					<a
						href="mailto:info@webdeploy.it?subject={t('services.backup.emailSubject')}"
						class="btn-action"
					>
						{t('services.backup.cta.email')}
					</a>
					<a class="backup-example-link" href="#backup-walkthrough">
						{t('services.backup.cta.example')}
					</a>
				</div>
			</div>
			<figure class="home-service__art backup-hero-art">
				<img
					src={backupRestoreImage}
					alt={t('services.backup.heroImageAlt')}
					width="800"
					height="533"
					fetchpriority="high"
					decoding="async"
				/>
			</figure>
		</div>
	</section>

	<section
		id="backup-walkthrough"
		class="home-section backup-walkthrough"
		aria-labelledby="backup-walkthrough-title"
	>
		<div class="page-container backup-walkthrough__inner">
			<h2 id="backup-walkthrough-title">{t('services.backup.walkthrough.title')}</h2>
			<ol class="backup-walkthrough__steps">
				{#each steps as key (key)}
					<li>
						<div class="backup-step__copy">
							<strong>{t(`services.backup.walkthrough.steps.${key}.title`)}</strong>
							<span>{t(`services.backup.walkthrough.steps.${key}.body`)}</span>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<section class="home-section backup-band" aria-label={t('services.backup.detailsLabel')}>
		<div class="page-container">
			<div class="backup-grid">
				{#each sections as key (key)}
					<article class="backup-item">
						<h2 id="backup-{key}">{t(`services.backup.sections.${key}.title`)}</h2>
						<p class="home-service__subtitle">
							{t(`services.backup.sections.${key}.subtitle`)}
						</p>
						<p class="section-lead">{t(`services.backup.sections.${key}.body`)}</p>
					</article>
				{/each}
			</div>
			<figure class="backup-logo-credit">
				<img
					src="/images/borgbackup-logo.svg"
					alt={t('services.backup.imageAlt')}
					width="320"
					height="133"
					loading="lazy"
					decoding="async"
				/>
				<figcaption class="home-service__credit">
					{t('services.backup.imageCredit')}
					<a href="/images/borgbackup-logo-LICENSE.txt">{t('services.backup.licenceLink')}</a>
				</figcaption>
			</figure>
		</div>
	</section>

	<section class="home-service home-service--art-left backup-inwd" aria-labelledby="backup-inwd">
		<div class="page-container home-service__layout">
			<div class="home-service__copy">
				<h2 id="backup-inwd">{t('services.backup.subtitle')}</h2>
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

	<section class="backup-contact" aria-labelledby="backup-contact-title">
		<div class="backup-contact__inner">
			<div>
				<h2 id="backup-contact-title">{t('services.backup.cta.closingTitle')}</h2>
				<p>{t('services.backup.cta.closingBody')}</p>
			</div>
			<a
				href="mailto:info@webdeploy.it?subject={t('services.backup.emailSubject')}"
				class="btn-action"
			>
				{t('services.backup.cta.email')}
			</a>
		</div>
	</section>
</div>
