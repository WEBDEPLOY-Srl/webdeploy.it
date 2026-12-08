<script lang="ts">
	import { t } from '$lib/i18n';
	import LeafletMap from '$lib/components/LeafletMap.svelte';
	import Seo from '$lib/components/Seo.svelte';
</script>

<Seo title={t('contacts.title')} description={t('contacts.business.description')} />

<div class="utility-page contacts-page">
	<section class="contacts-hero" aria-labelledby="contacts-title">
		<div class="contacts-wrap contacts-hero__layout">
			<div class="contacts-hero__copy">
				<p class="utility-kicker"><span class="pixel-spark" aria-hidden="true"></span>{t('contacts.eyebrow')}</p>
				<h1 id="contacts-title">{t('contacts.title')}</h1>
				<p class="contacts-hero__lead">{t('contacts.lead')}</p>
			</div>
			<figure class="contacts-hero__art" aria-hidden="true">
				<img src="/design-art/connection.webp" alt="" width="700" height="700" />
			</figure>
		</div>
	</section>

	<section class="contacts-information" aria-label={t('contacts.title')}>
		<div class="contacts-wrap contacts-information__grid">
			<article class="contacts-entry">
				<div class="contacts-entry__heading">
					<span class="contacts-entry__marker" aria-hidden="true"></span>
					<h2>{t('contacts.business.title')}</h2>
				</div>
				<a href="mailto:info@webdeploy.it" class="contacts-email">info@webdeploy.it</a>
				<p class="contacts-entry__description">{t('contacts.business.description')}</p>
				<dl class="contacts-details">
					<div>
						<dt>{t('contacts.business.location')}</dt>
						<dd>{t('contacts.address')}</dd>
					</div>
					<div>
						<dt>{t('common.phone')}</dt>
						<dd><a href="tel:+393398183373">+39 339 8183373</a></dd>
					</div>
				</dl>
			</article>

			<article class="contacts-entry contacts-entry--careers">
				<div class="contacts-entry__heading">
					<span class="contacts-entry__marker" aria-hidden="true"></span>
					<h2>{t('contacts.careers.title')}</h2>
				</div>
				<a href="mailto:careers@webdeploy.it" class="contacts-email">careers@webdeploy.it</a>
				<p class="contacts-entry__description">{t('contacts.careers.description')}</p>
				<p class="contacts-perks">{t('contacts.careers.perks')}</p>
			</article>
		</div>
	</section>

	<section class="contacts-location" aria-label={t('contacts.business.location')}>
		<div class="contacts-wrap contacts-location__heading">
			<div>
				<p class="utility-kicker"><span class="pixel-spark" aria-hidden="true"></span>{t('contacts.business.location')}</p>
				<p class="contacts-location__address">{t('contacts.address')}</p>
			</div>
			<figure class="contacts-location__photo">
				<img
					src="/images/centro-torri-parma-900.webp"
					srcset="/images/centro-torri-parma-480.webp 480w, /images/centro-torri-parma-900.webp 900w"
					sizes="(max-width: 48rem) 8rem, 15rem"
					alt="A silhouetted tree and rooftops against an orange evening sky."
					width="900"
					height="1200"
					loading="lazy"
					decoding="async"
				/>
				<figcaption>Centro Torri, Parma</figcaption>
			</figure>
		</div>
		<div class="contacts-wrap contacts-location__map">
			<LeafletMap />
		</div>
	</section>
</div>

<style>
	.contacts-page {
		--utility-accent: var(--color-primary, #934844);
		--utility-ink: var(--color-text-heading, #172d40);
		--utility-muted: var(--color-text-body, #435a68);
		--utility-rule: var(--color-border-default, #dce3e0);
		--utility-paper: var(--color-background-dark, #fff);
		--utility-soft: var(--color-surface-dark, #f4f7f5);
		color: var(--utility-ink);
		font-family: var(--font-sans);
	}

	.contacts-wrap {
		width: min(100% - 2.5rem, 78rem);
		margin-inline: auto;
	}

	.utility-kicker {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin: 0 0 1.1rem;
		color: var(--utility-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		font-weight: 400;
		letter-spacing: 0.04em;
		line-height: 1.5;
	}

	.pixel-spark,
	.contacts-entry__marker {
		position: relative;
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		flex: none;
		background: var(--utility-accent);
		box-shadow: 0.35rem 0.35rem 0 #d1ad75;
	}

	.contacts-hero {
		padding: clamp(4.5rem, 8vw, 7rem) 0 clamp(2.5rem, 5vw, 4rem);
	}

	.contacts-hero__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(12rem, 0.55fr);
		align-items: center;
		gap: clamp(2rem, 7vw, 7rem);
	}

	.contacts-hero__copy {
		max-width: 45rem;
	}

	.contacts-hero h1 {
		margin: 0;
		color: var(--utility-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(4rem, 8.6vw, 7rem);
		font-weight: 600;
		letter-spacing: -0.055em;
		line-height: 0.86;
		text-wrap: balance;
	}

	.contacts-hero__lead {
		max-width: 35rem;
		margin: 1.7rem 0 0;
		color: var(--utility-muted);
		font-size: clamp(1.05rem, 1.5vw, 1.2rem);
		line-height: 1.7;
	}

	.contacts-hero__art {
		width: min(100%, 20rem);
		margin: 0 auto;
	}

	.contacts-hero__art img {
		display: block;
		width: 100%;
		height: auto;
	}

	.contacts-information {
		padding: clamp(2rem, 4vw, 3.25rem) 0 clamp(3rem, 6vw, 5.5rem);
		border-top: 1px solid var(--utility-rule);
	}

	.contacts-information__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.contacts-entry {
		min-width: 0;
		padding: 0 clamp(1.5rem, 4vw, 4rem) 0 0;
	}

	.contacts-entry + .contacts-entry {
		padding: 0 0 0 clamp(1.5rem, 4vw, 4rem);
		border-left: 1px solid var(--utility-rule);
	}

	.contacts-entry__heading {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1.25rem;
	}

	.contacts-entry__marker {
		width: 0.45rem;
		height: 0.45rem;
		box-shadow: 0.25rem 0.25rem 0 #d1ad75;
	}

	.contacts-entry h2 {
		margin: 0;
		color: var(--utility-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(1.9rem, 3vw, 2.7rem);
		font-weight: 600;
		letter-spacing: -0.025em;
		line-height: 0.98;
	}

	.contacts-email {
		display: inline-block;
		margin-bottom: 1rem;
		color: var(--utility-accent);
		font-size: 1rem;
		font-weight: 600;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}

	.contacts-entry__description {
		max-width: 37rem;
		margin: 0;
		color: var(--utility-muted);
		font-size: 0.98rem;
		line-height: 1.7;
	}

	.contacts-details {
		display: grid;
		gap: 1rem;
		margin: 1.5rem 0 0;
	}

	.contacts-details dt {
		margin-bottom: 0.25rem;
		color: var(--utility-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.72rem;
		line-height: 1.5;
	}

	.contacts-details dd {
		margin: 0;
		color: var(--utility-ink);
		font-size: 0.95rem;
		line-height: 1.6;
	}

	.contacts-details a {
		color: inherit;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	.contacts-details a:hover,
	.contacts-email:hover {
		color: var(--utility-ink);
	}

	.contacts-perks {
		margin: 1.25rem 0 0;
		padding-top: 1rem;
		border-top: 1px solid var(--utility-rule);
		color: var(--utility-muted);
		font-size: 0.82rem;
		line-height: 1.65;
	}

	.contacts-location {
		padding: clamp(2rem, 4vw, 3rem) 0 clamp(4rem, 8vw, 6rem);
		background: var(--utility-soft);
	}

	.contacts-location__heading {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(8rem, 15rem);
		justify-content: space-between;
		align-items: center;
		padding-bottom: 1.25rem;
	}

	.contacts-location__photo {
		width: 100%;
		margin: 0;
	}

	.contacts-location__photo img {
		display: block;
		width: 100%;
		height: auto;
	}

	.contacts-location__photo figcaption {
		margin-top: 0.45rem;
		color: var(--utility-muted);
		font-size: 0.75rem;
		line-height: 1.45;
	}

	.contacts-location__heading .utility-kicker {
		margin-bottom: 0.5rem;
	}

	.contacts-location__address {
		margin: 0;
		color: var(--utility-ink);
		font-size: 1rem;
		line-height: 1.6;
	}

	.contacts-location__map {
		overflow: hidden;
		border: 1px solid var(--utility-rule);
	}

	.contacts-page a:focus-visible {
		outline: 2px solid var(--utility-accent);
		outline-offset: 4px;
	}

	@media (max-width: 48rem) {
		.contacts-wrap {
			width: min(100% - 2rem, 38rem);
		}

		.contacts-hero__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}

		.contacts-hero__art {
			width: min(100%, 15rem);
			margin: 0 0 0 auto;
		}

		.contacts-location__heading {
			grid-template-columns: minmax(0, 1fr) 8rem;
			gap: 1rem;
		}

		.contacts-information__grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 2.5rem;
		}

		.contacts-entry,
		.contacts-entry + .contacts-entry {
			padding: 0;
			border-left: 0;
		}

		.contacts-entry + .contacts-entry {
			padding-top: 2.5rem;
			border-top: 1px solid var(--utility-rule);
		}
	}
</style>
