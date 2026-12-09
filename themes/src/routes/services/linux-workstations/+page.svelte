<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import '$lib/linux-workstations.css';
	import '../../../../../src/assets/css/components/linux-section-nav.css';
	import Seo from '$lib/components/Seo.svelte';
	import lake480 from '../../../../../src/static/images/linux-field/lakeshore-post-480.webp?url';
	import lake960 from '../../../../../src/static/images/linux-field/lakeshore-post-960.webp?url';
	import bridge480 from '../../../../../src/static/images/linux-field/tower-bridge-480.webp?url';
	import bridge1080 from '../../../../../src/static/images/linux-field/tower-bridge-1080.webp?url';

	type Example = { item: string; result: string };
	type Step = { title: string; body: string };
	type PilotDetail = { item: string; result: string };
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
	<section class="home-service linux-intro" aria-labelledby="linux-title">
		<div class="page-container home-service__layout linux-intro__layout">
			<div class="home-service__copy linux-intro__copy">
				<a href="/services" class="back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<div class="linux-nameplate">
					<span>{t('services.linux.title')}</span>
				</div>
				<h1 id="linux-title" class="section-title"><span>{t('services.linux.heroHeadline.first')}</span> <span class="linux-title__invitation">{t('services.linux.heroHeadline.second')}</span></h1>
				<p class="home-service__subtitle linux-intro__subtitle">{t('services.linux.subtitle')}</p>
				<p class="section-lead">{t('services.linux.description')}</p>
				<div class="linux-intro__actions">
					<a
						href={`mailto:info@webdeploy.it?subject=${t('services.linux.emailSubject')}`}
						class="linux-action linux-action--primary"
					>
						{t('services.linux.pilotCta')}
					</a>
					<a href="#linux-inventory" class="linux-action linux-action--text">
						{t('services.linux.seeChecks')}
					</a>
				</div>
			</div>
			<figure class="home-service__art linux-intro__art">
				<img class="linux-tux" src="/design-art/linux.webp" width="700" height="700" alt="Tux" fetchpriority="high" decoding="async" />
			</figure>
		</div>
	</section>

	<nav class="linux-section-nav" aria-label={t('services.linux.sectionNav.label')}>
		<div class="linux-section-nav__inner">
			<a href="#linux-test-machine">{t('services.linux.sectionNav.scope')} <span aria-hidden="true">↓</span></a>
			<a href="#linux-inventory">{t('services.linux.sectionNav.checks')} <span aria-hidden="true">↓</span></a>
			<a href="#linux-testing">{t('services.linux.sectionNav.rollout')} <span aria-hidden="true">↓</span></a>
			<a href="#linux-support">{t('services.linux.sectionNav.support')} <span aria-hidden="true">↓</span></a>
		</div>
	</nav>

	<section class="home-service linux-pilot" aria-labelledby="linux-test-machine">
		<div class="page-container linux-pilot__layout">
			<div class="home-service__copy">
				<h2 id="linux-test-machine">{t('services.linux.testMachine.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.testMachine.subtitle')}</p>
				<p class="section-lead">{t('services.linux.testMachine.body')}</p>
				<dl class="linux-pilot__details" aria-label={t('services.linux.testMachine.planLabel')}>
					{#each tObj<PilotDetail[]>('services.linux.testMachine.plan') ?? [] as detail (detail.item)}
						<div>
							<dt>{detail.item}</dt>
							<dd>{detail.result}</dd>
						</div>
					{/each}
				</dl>
			</div>
			<figure class="linux-section-photo">
				<img
					class="linux-section-photo__image"
					src={lake960}
					srcset={`${lake480} 480w, ${lake960} 960w`}
					sizes="(min-width: 80rem) 37rem, (min-width: 64rem) 46vw, (min-width: 48rem) 42rem, 92vw"
					width="960"
					height="960"
					alt={t('services.linux.photos.lakeshoreAlt')}
					loading="lazy"
					decoding="async"
				/>
			</figure>
		</div>
	</section>

	<section class="home-service linux-checks" aria-labelledby="linux-inventory">
		<div class="page-container home-service__layout linux-checks__layout">
			<div class="home-service__copy">
				<h2 id="linux-inventory">{t('services.linux.inventory.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.inventory.subtitle')}</p>
				<p class="section-lead">{t('services.linux.inventory.body')}</p>
				<figure class="linux-section-photo">
					<img
						class="linux-section-photo__image"
						src={bridge1080}
						srcset={`${bridge480} 480w, ${bridge1080} 1080w`}
						sizes="(min-width: 80rem) 30rem, (min-width: 64rem) 37vw, (min-width: 48rem) 38rem, 92vw"
						width="1080"
						height="720"
						alt={t('services.linux.photos.bridgeAlt')}
						loading="lazy"
						decoding="async"
					/>
				</figure>
			</div>
			<figure class="inventory">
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
			<div class="linux-band__intro">
				<h2 id="linux-testing" class="section-title">{t('services.linux.testing.title')}</h2>
				<p class="home-service__subtitle">{t('services.linux.testing.subtitle')}</p>
				<p class="section-lead">{t('services.linux.testing.body')}</p>
			</div>
			<ul class="linux-steps">
				{#each tObj<Step[]>('services.linux.testing.steps') ?? [] as step (step.title)}
					<li>
						<h3>{step.title}</h3>
						<p>{step.body}</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="home-service linux-support" aria-labelledby="linux-support">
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

	<section class="linux-contact" aria-labelledby="linux-contact-title">
		<div class="page-container linux-contact__layout">
			<div>
				<h2 id="linux-contact-title">{t('services.linux.contactTitle')}</h2>
				<p>{t('services.linux.contactBody')}</p>
			</div>
			<a
				href={`mailto:info@webdeploy.it?subject=${t('services.linux.emailSubject')}`}
				class="linux-action linux-action--primary"
			>
				{t('services.linux.pilotCta')}
			</a>
		</div>
	</section>
</div>
