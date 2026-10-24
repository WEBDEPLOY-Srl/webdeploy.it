<script lang="ts">
	import { t } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
</script>

<Seo
	title={t('home.heroText')}
	description={t('home.heroTagline')}
	image="/images/webdeploy-outpost.webp"
/>

<div class="home-page">
	<section class="home-arrival" aria-labelledby="home-title">
		<figure class="home-arrival__scene">
			<img
				src="/images/webdeploy-outpost.webp"
				alt="A server rack and warmly lit counter inside a city outpost at dusk."
				width="1536"
				height="1024"
				loading="eager"
				fetchpriority="high"
				decoding="async"
			/>
		</figure>

		<div class="home-arrival__copy">
			<h1 id="home-title">{t('home.heroText')}</h1>
			<p class="home-arrival__place">A place in the INWD world.</p>
			<p class="home-arrival__description">{t('home.heroTagline')}</p>
			<div class="home-arrival__actions">
				<a href="/services" class="home-action home-action--primary">{t('home.servicesBtn')}</a>
				<a href="/developer-manifesto" class="home-action home-action--secondary">
					{t('home.manifestoBtn')}
				</a>
			</div>
			<a class="home-arrival__hq" href="/hq/index.html">{t('home.hqTitle')}</a>
		</div>
	</section>

	<section class="home-directory" aria-labelledby="home-directory-title">
		<div class="home-container">
			<header class="home-directory__intro">
				<h2 id="home-directory-title">{t('home.servicesTitle')}</h2>
				<p>{t('home.servicesDescription')}</p>
			</header>

			<ul class="home-directory__list">
				<li>
					<article class="home-directory__entry">
						<div>
							<h3>{t('home.features.linux.title')}</h3>
							<p>{t('home.features.linux.details')}</p>
						</div>
						<a href="/services#linux">{t('home.features.linux.linkLabel')}</a>
					</article>
				</li>
				<li>
					<article class="home-directory__entry">
						<div>
							<h3>{t('home.features.privacy.title')}</h3>
							<p>{t('home.features.privacy.details')}</p>
						</div>
						<a href="/contacts">{t('home.ctaContact')}</a>
					</article>
				</li>
				<li>
					<article class="home-directory__entry">
						<div>
							<h3>{t('home.features.inwd.title')}</h3>
							<p>{t('home.features.inwd.details')}</p>
						</div>
						<a href="/services#inwd">{t('home.features.inwd.linkLabel')}</a>
					</article>
				</li>
			</ul>

			<a class="home-directory__all" href="/services">{t('home.servicesBtn')}</a>
		</div>
	</section>

	<section class="home-about" aria-labelledby="home-about-title">
		<div class="home-container home-about__content">
			<div>
				<h2 id="home-about-title">{t('home.aboutTitle')}</h2>
				<p>{t('home.aboutDescription')}</p>
			</div>
			<a href="/developer-manifesto">{t('home.aboutLink')}</a>
		</div>
	</section>

	<section class="home-contact" aria-labelledby="home-contact-title">
		<div class="home-container home-contact__content">
			<div>
				<h2 id="home-contact-title">{t('home.ctaTitle')}</h2>
				<p>{t('home.ctaDescription')}</p>
			</div>
			<a href="/contacts">{t('home.ctaContact')}</a>
		</div>
	</section>
</div>

<style>
	.home-page {
		background: var(--home-ink);
		color: var(--home-light);
		font-family: var(--home-font-reading);
	}

	.home-container {
		width: 100%;
		max-width: 80rem;
		margin-inline: auto;
		padding-inline: 1rem;
	}

	.home-arrival {
		display: grid;
		max-width: 100rem;
		margin-inline: auto;
		background: var(--home-ink);
	}

	.home-arrival__scene {
		min-width: 0;
		margin: 0;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		background: var(--home-steel);
	}

	.home-arrival__scene img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
	}

	.home-arrival__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		padding: clamp(2rem, 7vw, 4rem) clamp(1.25rem, 7vw, 4rem);
	}

	.home-arrival h1,
	.home-directory h2,
	.home-directory h3,
	.home-about h2,
	.home-contact h2 {
		font-family: var(--font-display);
		font-weight: 400;
		letter-spacing: -0.02em;
	}

	.home-arrival h1 {
		max-width: 9ch;
		margin: 0;
		color: var(--home-light);
		font-size: clamp(3.75rem, 15vw, 6rem);
		line-height: 0.86;
	}

	.home-arrival__place {
		margin: 1.25rem 0 0;
		color: var(--home-amber);
		font-size: clamp(1.125rem, 2vw, 1.375rem);
		font-weight: 650;
		line-height: 1.4;
	}

	.home-arrival__description {
		max-width: 52ch;
		margin: 1rem 0 0;
		color: var(--home-muted);
		font-size: clamp(1rem, 1.25vw, 1.125rem);
		line-height: 1.7;
	}

	.home-arrival__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 1.75rem;
	}

	.home-action {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1rem;
		font-size: 0.9375rem;
		font-weight: 650;
		line-height: 1.3;
		text-decoration: none;
		transition:
			background-color 160ms ease,
			color 160ms ease,
			border-color 160ms ease;
	}

	.home-action--primary {
		border: 1px solid var(--home-amber);
		background: var(--home-amber);
		color: var(--home-ink);
	}

	.home-action--primary:hover {
		border-color: var(--home-light);
		background: var(--home-light);
	}

	.home-action--secondary {
		border: 1px solid rgba(184, 187, 178, 0.55);
		color: var(--home-light);
	}

	.home-action--secondary:hover {
		border-color: var(--home-light);
		background: rgba(242, 229, 204, 0.08);
	}

	.home-arrival__hq {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		margin-top: 0.875rem;
		color: var(--home-cyan);
		font-size: 0.9375rem;
		line-height: 1.5;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}

	.home-directory {
		padding-block: clamp(3.5rem, 8vw, 6.5rem);
		background: var(--home-light);
		color: var(--home-ink);
	}

	.home-directory__intro {
		max-width: 56rem;
	}

	.home-directory h2,
	.home-about h2,
	.home-contact h2 {
		margin: 0;
		font-size: clamp(2.5rem, 5vw, 3.5rem);
		line-height: 0.98;
	}

	.home-directory__intro > p,
	.home-about__content > div > p,
	.home-contact__content > div > p {
		max-width: 60ch;
		margin: 1.125rem 0 0;
		font-size: 1.0625rem;
		line-height: 1.7;
	}

	.home-directory__intro > p {
		color: #34434a;
	}

	.home-directory__list {
		margin: 2.5rem 0 0;
		padding: 0;
		border-top: 1px solid rgba(16, 24, 32, 0.24);
		list-style: none;
	}

	.home-directory__list > li {
		border-bottom: 1px solid rgba(16, 24, 32, 0.24);
	}

	.home-directory__entry {
		display: grid;
		gap: 0.875rem 2rem;
		padding-block: 1.375rem;
	}

	.home-directory h3 {
		margin: 0;
		color: var(--home-ink);
		font-size: clamp(1.875rem, 3.5vw, 2.5rem);
		line-height: 1.02;
	}

	.home-directory__entry p {
		max-width: 62ch;
		margin: 0.5rem 0 0;
		color: #34434a;
		font-size: 1rem;
		line-height: 1.65;
	}

	.home-directory__entry a,
	.home-directory__all {
		display: inline-flex;
		width: fit-content;
		min-height: 2.75rem;
		align-items: center;
		color: #68430f;
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		line-height: 1.4;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}

	.home-directory__entry a:hover,
	.home-directory__all:hover {
		color: #31200a;
		text-decoration-thickness: 2px;
	}

	.home-directory__all {
		margin-top: 1.5rem;
	}

	.home-about {
		padding-block: clamp(3.5rem, 7vw, 6rem);
		background: var(--home-steel);
		color: var(--home-light);
	}

	.home-about__content {
		display: grid;
		gap: 1.5rem 3rem;
		align-items: end;
	}

	.home-about h2 {
		color: var(--home-light);
	}

	.home-about__content > div > p {
		color: var(--home-muted);
	}

	.home-about__content > a {
		display: inline-flex;
		width: fit-content;
		min-height: 2.75rem;
		align-items: center;
		color: var(--home-amber);
		font-size: 0.9375rem;
		line-height: 1.5;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}

	.home-about__content > a:hover {
		color: var(--home-light);
	}

	.home-contact {
		padding-block: clamp(3rem, 6vw, 5rem);
		background: var(--home-amber);
		color: var(--home-ink);
	}

	.home-contact h2 {
		color: var(--home-ink);
	}

	.home-contact__content > div > p {
		color: #28343a;
	}

	.home-contact__content > a {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.25rem;
		background: var(--home-ink);
		color: var(--home-light);
		font-size: 0.9375rem;
		font-weight: 650;
		line-height: 1.4;
		text-decoration: none;
		transition: background-color 160ms ease;
	}

	.home-contact__content > a:hover {
		background: var(--home-steel);
	}

	.home-contact__content {
		display: grid;
		gap: 1.5rem 3rem;
		align-items: end;
	}

	@media (min-width: 40rem) {
		.home-container {
			padding-inline: 1.5rem;
		}

		.home-directory__entry {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
		}
	}

	@media (min-width: 64rem) {
		.home-arrival {
			grid-template-columns: minmax(0, 1.2fr) minmax(22rem, 0.8fr);
			align-items: center;
		}

		.home-arrival__copy {
			padding: clamp(2.5rem, 5vw, 5rem);
		}

		.home-arrival h1 {
			font-size: clamp(4.5rem, 6.25vw, 6rem);
		}

		.home-about__content,
		.home-contact__content {
			grid-template-columns: minmax(0, 1fr) auto;
			justify-content: space-between;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.home-page a {
			transition: none;
		}
	}
</style>
