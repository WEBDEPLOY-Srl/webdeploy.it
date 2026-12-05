<script lang="ts">
	import { t } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import ShareButtons from '$lib/components/ShareButtons.svelte';
</script>

<Seo
	title={t('news.fosdem2026.title')}
	description={t('news.fosdem2026.description')}
	image="/fosdem-2026.jpg"
	type="article"
	publishedTime="2026-02-04"
/>

<div class="editorial-article">
	<div class="editorial-article__container">
		<!-- Back link -->
		<a
			href="/news"
			class="editorial-article__back"
		>
			<span aria-hidden="true">←</span>{t('news.backToNews')}
		</a>

		<!-- Article Header -->
		<header class="editorial-article__header">
			<p class="editorial-article__date">
				<time datetime="2026-02-04">{t('news.fosdem2026.date')}</time>
			</p>
			<h1 class="editorial-article__title">
				{t('news.fosdem2026.title')}
			</h1>

			<ShareButtons
				url="https://webdeploy.it/news/fosdem-2026"
				title={t('news.fosdem2026.title')}
				date={t('news.fosdem2026.date')}
				image="/fosdem-2026.jpg"
			/>
		</header>

		<!-- Featured Image -->
		<figure class="editorial-article__image editorial-article__image--portrait">
			<img
				src="/fosdem-2026.jpg"
				alt={t('news.fosdem2026.imageAlt')}
				width="1600"
				height="2133"
				loading="eager"
				decoding="async"
				fetchpriority="high"
				class="editorial-article__photo"
			/>
		</figure>

		<!-- Article Content -->
		<article class="editorial-article__body">
			<div class="editorial-article__content">
				<p class="text-slate-400 leading-relaxed text-lg mb-6">
					{t('news.fosdem2026.descriptionBeforeLink')}<a
						href="https://metal-stack.io"
						target="_blank"
						rel="noopener noreferrer"
						class="text-primary underline underline-offset-2"
					>metal-stack.io<span class="sr-only"> {t('common.opensInNewTab')}</span></a>{t('news.fosdem2026.descriptionAfterLink')}
				</p>

				<p class="text-slate-400 leading-relaxed mb-8">
					{t('news.fosdem2026.intro')}
				</p>

				<!-- What is FOSDEM -->
				<h2 class="text-xl font-display uppercase text-primary mb-4">
					{t('news.fosdem2026.whatIsFosdem')}
				</h2>
				<p class="text-slate-400 leading-relaxed mb-8">
					{t('news.fosdem2026.whatIsFosdemDescription')}
				</p>

				<!-- CRA Devroom -->
				<h2 class="text-xl font-display uppercase text-secondary mb-4">
					{t('news.fosdem2026.craRoom')}
				</h2>
				<p class="text-slate-400 leading-relaxed mb-8">
					{t('news.fosdem2026.craRoomDescription')}
				</p>

				<!-- SBOM Room -->
				<h2 class="text-xl font-display uppercase text-primary mb-4">
					{t('news.fosdem2026.sbomRoom')}
				</h2>
				<p class="text-slate-400 leading-relaxed mb-8">
					{t('news.fosdem2026.sbomRoomDescription')}
				</p>

				<!-- Community -->
				<h2 class="text-xl font-display uppercase text-primary mb-4">
					{t('news.fosdem2026.community')}
				</h2>
				<p class="text-slate-400 leading-relaxed mb-6">
					{t('news.fosdem2026.communityDescription')}
				</p>

				<!-- External Link -->
				<div class="editorial-article__source">
					<div class="flex flex-col sm:flex-row items-center justify-center gap-4">
						<a
							href="https://fosdem.org"
							target="_blank"
							rel="noopener noreferrer"
							class="editorial-article__source-link"
						>
							{t('news.fosdem2026.visitFosdem')}
							<span class="text-sm" aria-hidden="true">↗</span>
							<span class="sr-only">{t('common.opensInNewTab')}</span>
						</a>
					</div>
				</div>
			</div>
		</article>

		<!-- CTA -->
		<div class="editorial-article__contact">
			<a
				href="/contacts"
				class="editorial-article__contact-link"
			>
				{t('news.contactUs')}
			</a>
		</div>
	</div>
</div>


<style>
	.editorial-article {
		--editorial-paper: #fbfaf6;
		--editorial-soft: #f0efe8;
		--editorial-ink: #172d40;
		--editorial-muted: #4b5f6c;
		--editorial-rule: #dfe2dd;
		--editorial-accent: #934844;
		padding-block: clamp(2.75rem, 6vw, 5.5rem) clamp(4rem, 8vw, 7rem);
		background: var(--editorial-paper);
		color: var(--editorial-ink);
		font-family: var(--font-sans);
	}

	.editorial-article__container {
		width: min(100% - 3rem, 76rem);
		margin-inline: auto;
	}

	.editorial-article__back {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		margin-bottom: clamp(2rem, 4vw, 3.5rem);
		color: var(--editorial-muted);
		font-size: 0.9rem;
		text-decoration: none;
	}

	.editorial-article__back span {
		color: var(--editorial-accent);
		font-size: 1.1rem;
	}

	.editorial-article__back:hover {
		color: var(--editorial-accent);
		text-decoration: underline;
		text-underline-offset: 0.25rem;
	}

	.editorial-article__header {
		max-width: 68rem;
		margin-bottom: clamp(2rem, 4vw, 3.25rem);
	}

	.editorial-article__date {
		margin: 0 0 1.15rem;
		color: var(--editorial-accent);
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.76rem;
		letter-spacing: 0.025em;
	}

	.editorial-article__title {
		max-width: 21ch;
		margin: 0 0 2rem;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(3rem, 6vw, 5.65rem);
		font-weight: 500;
		letter-spacing: -0.045em;
		line-height: 0.94;
		text-wrap: pretty;
	}

	.editorial-article__image {
		width: 100%;
		margin: 0 auto clamp(2.75rem, 6vw, 5rem);
		background: var(--editorial-soft);
	}

	.editorial-article__image--portrait {
		width: min(100%, 34rem);
	}


	.editorial-article__photo {
		display: block;
		width: 100%;
		max-height: 48rem;
		object-fit: contain;
	}

	.editorial-article__body {
		max-width: 48rem;
		margin-inline: auto;
		color: var(--editorial-ink);
		font-family: var(--font-sans);
	}

	.editorial-article__content {
		max-width: 100%;
	}

	.editorial-article__body p {
		margin: 0 0 1.5rem;
		color: var(--editorial-muted);
		font-size: 1rem;
		line-height: 1.82;
	}

	.editorial-article__body p:first-child {
		margin-bottom: 1.75rem;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(1.55rem, 2.5vw, 2rem);
		line-height: 1.35;
	}

	.editorial-article__body h2 {
		margin: clamp(2.5rem, 5vw, 4rem) 0 0.8rem;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(2rem, 3.3vw, 2.8rem);
		font-weight: 500;
		letter-spacing: -0.025em;
		line-height: 1.02;
		text-transform: none;
	}

	.editorial-article__body h2:first-child {
		margin-top: 0;
	}

	.editorial-article__body a {
		color: var(--editorial-accent);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	.editorial-article__body a:hover {
		color: var(--editorial-ink);
	}

	.editorial-article__body a:focus-visible,
	.editorial-article__back:focus-visible,
	.editorial-article__source-link:focus-visible,
	.editorial-article__contact-link:focus-visible {
		outline: 3px solid var(--editorial-accent);
		outline-offset: 0.25rem;
	}

	.editorial-article__source {
		margin-top: 2.25rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--editorial-rule);
	}

	.editorial-article__source-link {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		gap: 0.65rem;
		padding: 0.7rem 1rem;
		border: 1px solid var(--editorial-ink);
		color: var(--editorial-ink);
		font-size: 0.92rem;
		font-weight: 600;
		text-decoration: none;
		transition: background-color 160ms ease, color 160ms ease;
	}

	.editorial-article__source-link:hover {
		background: var(--editorial-ink);
		color: var(--editorial-paper);
	}

	.editorial-article__contact {
		margin-top: clamp(3rem, 6vw, 5rem);
		padding-top: 1.5rem;
		border-top: 1px solid var(--editorial-rule);
		text-align: center;
	}

	.editorial-article__contact-link {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.25rem;
		background: var(--editorial-ink);
		color: var(--editorial-paper);
		font-size: 0.92rem;
		font-weight: 600;
		text-decoration: none;
		transition: background-color 160ms ease;
	}

	.editorial-article__contact-link:hover {
		background: var(--editorial-accent);
	}

	@media (max-width: 48rem) {
		.editorial-article__container {
			width: min(100% - 2rem, 76rem);
		}

		.editorial-article__photo {
			max-height: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.editorial-article__source-link,
		.editorial-article__contact-link {
			transition: none;
		}
	}
</style>
