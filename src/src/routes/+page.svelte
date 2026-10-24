<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Hero from '$lib/components/Hero.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import TuxBreakout from '$lib/components/TuxBreakout.svelte';

	const services = [
		{ key: 'linux', href: '/services#linux', image: '/icon-linux.svg', diagram: false },
		{ key: 'privacy', href: '/contacts', image: '/icon-privacy.svg', diagram: false },
		{ key: 'inwd', href: '/services#inwd', image: '/inwd-infra.svg', diagram: true }
	];
</script>

<Seo title={t('home.heroText')} description={t('home.heroTagline')} image="/webdeploy-logo.svg" />

<svelte:head>
	<link rel="preload" as="image" href="/images/neon-ruin-cafe-inwd.webp" fetchpriority="high" />
</svelte:head>

<div class="home-page">
	<div class="home-hero">
		<Hero
			name={t('home.heroName')}
			text={t('home.heroText')}
			tagline={t('home.heroTagline')}
			subtitle={t('home.heroSubtitle')}
			readable={true}
			actions={[
				{ text: t('home.servicesBtn'), href: '/services', primary: true },
				{ text: t('home.manifestoBtn'), href: '/developer-manifesto', primary: false }
			]}
		/>
	</div>

	<section class="home-section home-tux" aria-labelledby="home-tux-title">
		<div class="home-container home-tux__layout">
			<div class="home-tux__copy">
				<p class="home-eyebrow">{t('home.tux.eyebrow')}</p>
				<h2 id="home-tux-title">{t('home.tux.title')}</h2>
				<p>{t('home.tux.description')}</p>
			</div>
			<TuxBreakout />
		</div>
	</section>

	<section class="home-section home-services" aria-labelledby="home-services-title">
		<div class="home-container">
			<div class="home-section__intro">
				<p class="home-eyebrow">{t('home.servicesEyebrow')}</p>
				<h2 id="home-services-title">{t('home.servicesTitle')}</h2>
				<p>{t('home.servicesDescription')}</p>
			</div>
		</div>
	</section>

	{#each services as service, index (service.key)}
		<section
			id="home-service-{service.key}"
			class="home-service"
			class:home-service--alt={index % 2 === 1}
			aria-labelledby="home-service-{service.key}-title"
		>
			<div class="home-container home-service__layout">
				<div class="home-service__copy">
					<p class="home-eyebrow">
						<span class="home-service__index">{String(index + 1).padStart(2, '0')}</span>
						{t(`home.serviceSections.${service.key}.eyebrow`)}
					</p>
					<h3 id="home-service-{service.key}-title">{t(`home.serviceSections.${service.key}.title`)}</h3>
					<p class="home-service__lead">{t(`home.serviceSections.${service.key}.lead`)}</p>
					<ul class="home-service__points">
						{#each tObj<string[]>(`home.serviceSections.${service.key}.points`) ?? [] as point}
							<li>{point}</li>
						{/each}
					</ul>
					<a href={service.href} class="home-service__link">
						{t(`home.serviceSections.${service.key}.linkLabel`)} <span aria-hidden="true">→</span>
					</a>
				</div>
				<figure class="home-service__visual" class:home-service__visual--diagram={service.diagram}>
					{#if service.diagram}
						<img
							src={service.image}
							alt={t(`home.serviceSections.${service.key}.imageAlt`)}
							width="800"
							height="400"
							loading="lazy"
							decoding="async"
						/>
					{:else}
						<img src={service.image} alt="" width="160" height="160" loading="lazy" decoding="async" />
					{/if}
				</figure>
			</div>
		</section>
	{/each}

	<section class="home-section home-about" aria-labelledby="home-about-title">
		<div class="home-container home-about__content">
			<figure class="home-about__image">
				<img
					src="/webdeploy-hq.svg"
					alt={t('home.aboutImageAlt')}
					width="1200"
					height="514"
					loading="lazy"
					decoding="async"
				/>
			</figure>
			<div class="home-about__copy">
				<p class="home-eyebrow">{t('home.aboutEyebrow')}</p>
				<h2 id="home-about-title">{t('home.aboutTitle')}</h2>
				<p>{t('home.aboutDescription')}</p>
				<a href="/developer-manifesto">
					{t('home.aboutLink')} <span aria-hidden="true">→</span>
				</a>
			</div>
		</div>
	</section>

	<section class="home-section home-contact" aria-labelledby="home-contact-title">
		<div class="home-container home-contact__content">
			<div>
				<p class="home-eyebrow">{t('home.ctaEyebrow')}</p>
				<h2 id="home-contact-title">{t('home.ctaTitle')}</h2>
				<p>{t('home.ctaDescription')}</p>
			</div>
			<a href="/contacts" class="home-contact__action">{t('home.ctaContact')}</a>
		</div>
	</section>
</div>

<style>
	.home-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}

	.home-container {
		width: 100%;
		max-width: 80rem;
		margin-inline: auto;
		padding-inline: 1rem;
	}

	.home-section {
		padding: clamp(4rem, 8vw, 7rem) 0;
	}

	.home-section__intro {
		max-width: 42rem;
	}

	.home-tux {
		border-block: 1px solid rgba(0, 240, 255, 0.18);
		background: rgba(14, 22, 33, 0.68);
	}

	.home-tux__layout {
		display: grid;
		gap: clamp(2rem, 5vw, 4rem);
		align-items: center;
	}

	.home-services {
		padding-bottom: 0;
	}

	.home-service {
		padding: clamp(3.5rem, 7vw, 6rem) 0;
	}

	.home-service + .home-service {
		border-top: 1px solid rgba(0, 240, 255, 0.12);
	}

	.home-service--alt {
		background: rgba(14, 22, 33, 0.68);
	}

	.home-service__layout {
		display: grid;
		gap: clamp(2rem, 5vw, 4rem);
		align-items: center;
	}

	.home-service__index {
		margin-right: 0.75rem;
		color: var(--color-secondary);
	}

	.home-service h3 {
		margin: 0;
		color: white;
		font-family: var(--font-display);
		font-size: clamp(1.75rem, 3.5vw, 2.5rem);
		font-weight: 400;
		line-height: 1.12;
		text-transform: uppercase;
	}

	.home-service__lead {
		max-width: 37rem;
		margin: 1.25rem 0 0;
		color: var(--color-text-body);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.7;
	}

	.home-service__points {
		display: grid;
		gap: 0.75rem;
		max-width: 37rem;
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.home-service__points li {
		position: relative;
		padding-left: 1.5rem;
		color: var(--color-text-body);
		font-size: 1rem;
		line-height: 1.6;
	}

	.home-service__points li::before {
		position: absolute;
		top: 0.6em;
		left: 0;
		width: 0.5rem;
		height: 0.5rem;
		background: var(--color-primary);
		content: '';
	}

	.home-service__visual {
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 31rem;
		aspect-ratio: 4 / 3;
		margin: 0;
		border: 1px solid rgba(0, 240, 255, 0.32);
		background:
			radial-gradient(circle at 50% 50%, rgba(0, 240, 255, 0.12), transparent 65%),
			var(--color-background-dark);
	}

	.home-service__visual img {
		width: clamp(6rem, 30%, 10rem);
		height: auto;
	}

	.home-service__visual--diagram {
		aspect-ratio: auto;
		padding: 0.75rem;
	}

	.home-service__visual--diagram img {
		display: block;
		width: 100%;
	}

	.home-eyebrow {
		margin: 0 0 1rem;
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.5;
		text-transform: uppercase;
	}

	.home-section h2 {
		margin: 0;
		color: white;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4.5vw, 3.25rem);
		font-weight: 400;
		letter-spacing: normal;
		line-height: 1.08;
		text-transform: uppercase;
	}

	.home-section__intro > p:last-child,
	.home-tux__copy > p:not(.home-eyebrow),
	.home-about__copy > p:not(.home-eyebrow),
	.home-contact p:not(.home-eyebrow) {
		max-width: 37rem;
		margin: 1.25rem 0 0;
		color: var(--color-text-body);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.7;
	}

	.home-about {
		border-block: 1px solid rgba(0, 240, 255, 0.18);
		background: rgba(14, 22, 33, 0.68);
	}

	.home-about__content {
		display: grid;
		gap: clamp(2rem, 6vw, 6rem);
		align-items: center;
	}

	.home-about__image {
		width: min(100%, 31rem);
		margin: 0;
		padding: 0.75rem;
		border: 1px solid rgba(0, 240, 255, 0.32);
		background: var(--color-background-dark);
	}

	.home-about__image img {
		display: block;
		width: 100%;
		height: auto;
	}

	.home-about__copy > a,
	.home-service__link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-top: 1.25rem;
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
	}

	.home-about__copy > a:hover,
	.home-service__link:hover {
		color: white;
		text-decoration: underline;
		text-underline-offset: 0.25rem;
	}

	.home-about__copy > a:focus-visible,
	.home-service__link:focus-visible,
	.home-contact__action:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 3px;
	}

	.home-contact {
		position: relative;
		overflow: hidden;
	}

	.home-contact::after {
		position: absolute;
		top: 1.5rem;
		right: max(1rem, calc((100% - 80rem) / 2));
		width: clamp(3rem, 11vw, 9rem);
		height: 3px;
		background: var(--color-secondary);
		content: '';
	}

	.home-contact__content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		align-items: flex-start;
	}

	.home-contact__action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		padding: 0.75rem 1.25rem;
		background: var(--color-primary);
		color: var(--color-background-dark);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
	}

	.home-contact__action:hover {
		background: white;
	}

	@media (min-width: 40rem) {
		.home-container {
			padding-inline: 1.5rem;
		}
	}

	@media (min-width: 48rem) {
		.home-contact__content {
			flex-direction: row;
			align-items: end;
			justify-content: space-between;
		}
	}

	@media (min-width: 64rem) {
		.home-container {
			padding-inline: 2rem;
		}

		.home-tux__layout {
			grid-template-columns: minmax(16rem, 0.75fr) minmax(0, 1.25fr);
		}

		.home-service__layout {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		}

		.home-service__visual {
			justify-self: end;
		}

		.home-service--alt .home-service__copy {
			order: 2;
		}

		.home-service--alt .home-service__visual {
			justify-self: start;
		}

		.home-about__content {
			grid-template-columns: minmax(16rem, 0.8fr) minmax(0, 1fr);
		}
	}
</style>
