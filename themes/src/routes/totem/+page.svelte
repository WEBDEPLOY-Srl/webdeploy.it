<script lang="ts">
	import { t } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Hero from '$lib/components/Hero.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import KioskDemo from '$lib/components/KioskDemo.svelte';

	const demoEmail = 'mailto:info@webdeploy.it?subject=inWD%20Kiosk%20demo';
</script>

<svelte:head>
	<link rel="stylesheet" href="/kiosk-landing.css" />
</svelte:head>

<Seo
	title={t('totem.metaTitle')}
	description={t('totem.metaDescription')}
	image="/images/og/totem.jpg"
/>

<div class="kiosk-page kiosk-editorial">
	<Hero
		eyebrow={t('totem.product')}
		name={t('totem.headline')}
		tagline={t('totem.heroTagline')}
		readable={true}
		actions={[
			{ text: t('totem.requestDemo'), href: demoEmail, primary: true },
			{ text: t('totem.tryDemo'), href: '#kiosk-demo' }
		]}
	>
		{#snippet visual()}
			<KioskDemo />
		{/snippet}
	</Hero>

	<section id="why-linux" class="kiosk-section kiosk-features" aria-label={t('totem.product')}>
		<div class="page-container kiosk-feature-layout">
			<figure class="kiosk-feature-art">
				<img src="/design-art/application.webp" alt="" width="700" height="700" loading="lazy" decoding="async" />
			</figure>
			<div class="kiosk-feature-list">
				<div class="kiosk-column">
					<h2 id="kiosk-applications-title">{t('totem.benefits.app.title')}</h2>
					<p class="section-lead">{t('totem.benefits.app.copy')}</p>
				</div>
				<div class="kiosk-column">
					<h2>{t('totem.benefits.brand.title')}</h2>
					<p class="section-lead">{t('totem.benefits.brand.copy')}</p>
				</div>
				<div id="kiosk-sonmi-title" class="kiosk-column">
					<h2 id="kiosk-technology-title">{t('totem.benefits.support.title')}</h2>
					<p class="section-lead">{t('totem.benefits.support.copy')}</p>
					<a class="underline" href="https://s451.net/en/">{t('totem.benefits.support.link')}</a>
				</div>
			</div>
		</div>
	</section>

	<section class="kiosk-cta" aria-labelledby="kiosk-cta-title">
		<div class="page-container kiosk-cta__content">
			<h2 id="kiosk-cta-title">{t('totem.cta.title')}</h2>
			<p class="kiosk-cta__description">{t('totem.cta.copy')}</p>
			<a href={demoEmail} class="kiosk-cta__button">{t('totem.requestDemo')}</a>
		</div>
	</section>
</div>
