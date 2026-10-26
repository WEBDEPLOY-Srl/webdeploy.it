<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Hero from '$lib/components/Hero.svelte';
	import Seo from '$lib/components/Seo.svelte';

	const features = ['openSource', 'windowsFree', 'developer'];
	const reasons = ['freedom', 'security', 'performance'];
</script>

<Seo
	title={t('totem.heroName')}
	description={t('totem.heroTagline')}
	image="/images/inwd-kiosk-photo.webp"
/>

<div class="kiosk-page">
	<Hero
		name={t('totem.heroName')}
		tagline={t('totem.heroTagline')}
		readable={true}
		image="/images/inwd-kiosk-photo.webp"
		imageAlt={t('totem.diagramAlt')}
		imageWidth={898}
		imageHeight={1752}
		actions={[
			{ text: t('totem.learnMore'), href: '#why-linux', primary: true },
			{ text: t('totem.requestDemo'), href: 'mailto:info@webdeploy.it', primary: false }
		]}
	/>

	<section class="kiosk-section kiosk-features" aria-label={t('totem.heroName')}>
		<div class="page-container kiosk-columns">
			{#each features as key (key)}
				<div class="kiosk-column">
					<h2>{t(`totem.features.${key}.title`)}</h2>
					<p class="section-lead">{t(`totem.features.${key}.details`)}</p>
				</div>
			{/each}
		</div>
	</section>

	<section
		id="why-linux"
		class="kiosk-section kiosk-section--band scroll-mt-24"
		aria-labelledby="kiosk-why-title"
	>
		<div class="page-container">
			<h2 id="kiosk-why-title" class="section-title">{t('totem.whyLinux.title')}</h2>
			<div class="kiosk-columns kiosk-columns--spaced">
				{#each reasons as key (key)}
					<div class="kiosk-column">
						<h3>{t(`totem.whyLinux.${key}.title`)}</h3>
						<ul class="section-points">
							{#each tObj<string[]>(`totem.whyLinux.${key}.items`) ?? [] as item}
								<li>{item}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section class="kiosk-section" aria-labelledby="kiosk-sonmi-title">
		<div class="page-container kiosk-split">
			<div>
				<h2 id="kiosk-sonmi-title" class="section-title">{t('totem.sonmi.title')}</h2>
				<p class="section-lead">{t('totem.sonmi.description')}</p>
				<ul class="section-points">
					{#each tObj<string[]>('totem.sonmi.features') ?? [] as feature}
						<li>{feature}</li>
					{/each}
				</ul>
			</div>
			<div class="kiosk-panel">
				<h3>{t('totem.iac.title')}</h3>
				<p class="section-lead">{t('totem.iac.description')}</p>
				<ul class="section-points">
					{#each tObj<string[]>('totem.iac.features') ?? [] as feature}
						<li>{feature}</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<section class="kiosk-section kiosk-section--band" aria-labelledby="kiosk-applications-title">
		<div class="page-container">
			<h2 id="kiosk-applications-title" class="section-title">{t('totem.applications.title')}</h2>
			<p class="section-lead">{t('totem.applications.description')}</p>
			<ul class="kiosk-tiles">
				{#each tObj<string[]>('totem.applications.items') ?? [] as item}
					<li>{item}</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="kiosk-section kiosk-contact" aria-labelledby="kiosk-contact-title">
		<div class="page-container kiosk-contact__content">
			<div>
				<h2 id="kiosk-contact-title" class="section-title">{t('totem.cta.title')}</h2>
				<p class="section-lead">{t('totem.cta.description')}</p>
				<p class="kiosk-contact__details">
					<strong>{t('totem.cta.email')}:</strong> info@webdeploy.it<br />
					<strong>{t('totem.cta.partnership')}:</strong>
					{t('totem.cta.poweredBy')}
					<a href="https://m4ss.net" target="_blank" rel="noopener noreferrer">
						m4ss.net
						<span class="sr-only">{t('common.opensInNewTab')}</span>
					</a>
					Sonmi OS
				</p>
			</div>
			<a href="mailto:info@webdeploy.it" class="btn-action">{t('totem.cta.button')}</a>
		</div>
	</section>
</div>

<style>
	.kiosk-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}

	.kiosk-section {
		padding: clamp(4rem, 8vw, 7rem) 0;
	}

	.kiosk-section--band {
		border-block: 1px solid rgba(0, 240, 255, 0.18);
		background: rgba(14, 22, 33, 0.68);
	}

	.kiosk-features {
		padding-top: 0;
	}

	.kiosk-columns {
		display: grid;
		gap: 2.5rem clamp(2rem, 4vw, 3.5rem);
	}

	.kiosk-columns--spaced {
		margin-top: clamp(2.5rem, 5vw, 3.5rem);
	}

	.kiosk-column {
		padding-top: 1.25rem;
		border-top: 2px solid var(--color-primary);
	}

	.kiosk-column h2,
	.kiosk-column h3,
	.kiosk-panel h3 {
		margin: 0;
		color: var(--color-secondary);
		font-family: var(--font-display);
		font-size: clamp(1.375rem, 2.2vw, 1.75rem);
		font-weight: 400;
		line-height: 1.2;
		text-transform: uppercase;
	}

	.kiosk-column .section-lead {
		margin-top: 0.75rem;
		font-size: 1rem;
	}

	.kiosk-split {
		display: grid;
		gap: clamp(2.5rem, 6vw, 5rem);
		align-items: start;
	}

	.kiosk-panel {
		padding: clamp(1.5rem, 3vw, 2.25rem);
		border: 1px solid rgba(0, 240, 255, 0.16);
		background: var(--color-background-dark);
	}

	.kiosk-tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 0.75rem;
		margin: 2rem 0 0;
		padding: 0;
		list-style: none;
	}

	.kiosk-tiles li {
		padding: 1.25rem;
		border: 1px solid rgba(0, 240, 255, 0.16);
		background: var(--color-background-dark);
		color: var(--color-text-body);
		line-height: 1.6;
	}

	.kiosk-contact {
		position: relative;
		overflow: hidden;
	}

	.kiosk-contact::after {
		position: absolute;
		top: 1.5rem;
		right: max(1rem, calc((100% - 80rem) / 2));
		width: clamp(3rem, 11vw, 9rem);
		height: 3px;
		background: var(--color-secondary);
		content: '';
	}

	.kiosk-contact__content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		align-items: flex-start;
	}

	.kiosk-contact__content .btn-action {
		flex-shrink: 0;
		margin-top: 0;
	}

	.kiosk-contact__details {
		margin: 1.5rem 0 0;
		color: var(--color-text-body);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		line-height: 1.8;
	}

	.kiosk-contact__details strong {
		color: var(--color-primary);
	}

	.kiosk-contact__details a {
		color: var(--color-primary);
		text-underline-offset: 0.2rem;
	}

	@media (min-width: 48rem) {
		.kiosk-columns {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.kiosk-contact__content {
			flex-direction: row;
			align-items: end;
			justify-content: space-between;
		}
	}

	@media (min-width: 64rem) {
		.kiosk-split {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		}
	}
</style>
