<script lang="ts">
	import { t } from '$lib/i18n';
	import NewsCard from '$lib/components/NewsCard.svelte';
	import Seo from '$lib/components/Seo.svelte';
</script>

<Seo title={t('news.title')} description={t('news.metaDescription')} />

<section class="editorial-news" aria-labelledby="news-title">
	<div class="editorial-news__container">
		<header class="editorial-news__heading">
			<h1 id="news-title">{t('news.title')}</h1>
			<p class="editorial-news__intro">{t('news.pageDescription')}</p>
		</header>

		<div class="editorial-news__feed">
			<NewsCard
				featured={true}
				title={t('news.php2shell.title')}
				date={t('news.php2shell.date')}
				dateTime="2026-10-22"
				image="/news-php2shell.webp"
				imageAlt={t('news.php2shell.imageAlt')}
				href="/news/php2shell-cve-2026-109618-109619"
				description={t('news.php2shell.description')}
			/>

			<NewsCard
				portrait={true}
				title={t('news.fosdem2026.title')}
				date={t('news.fosdem2026.date')}
				dateTime="2026-02-04"
				image="/fosdem-2026.jpg"
				imageAlt={t('news.fosdem2026.imageAlt')}
				href="/news/fosdem-2026"
				description={t('news.fosdem2026.description')}
			/>
		</div>
	</div>
</section>

<style>
	.editorial-news {
		--editorial-paper: #fbfaf6;
		--editorial-soft: #f0efe8;
		--editorial-ink: #172d40;
		--editorial-muted: #4b5f6c;
		--editorial-rule: #dfe2dd;
		--editorial-accent: #934844;
		background: var(--editorial-paper);
		color: var(--editorial-ink);
		font-family: var(--font-sans);
	}

	.editorial-news__container {
		width: min(100% - 3rem, 78rem);
		margin-inline: auto;
		padding-block: clamp(3.75rem, 8vw, 7.5rem) clamp(5rem, 9vw, 8rem);
	}

	.editorial-news__heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 3rem;
		margin-bottom: clamp(2.5rem, 5vw, 4.5rem);
		padding-bottom: 1.6rem;
		border-bottom: 1px solid var(--editorial-rule);
	}

	.editorial-news h1 {
		margin: 0;
		color: var(--editorial-ink);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(3.75rem, 8vw, 6.6rem);
		font-weight: 500;
		letter-spacing: -0.045em;
		line-height: 0.88;
	}

	.editorial-news__intro {
		max-width: 22rem;
		margin: 0 0 0.15rem;
		color: var(--editorial-muted);
		font-size: 1rem;
		line-height: 1.7;
	}

	.editorial-news__feed {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		align-items: start;
		gap: clamp(2.5rem, 6vw, 5rem) clamp(1.5rem, 3vw, 2.5rem);
	}

	@media (max-width: 48rem) {
		.editorial-news__container {
			width: min(100% - 2rem, 78rem);
		}

		.editorial-news__heading {
			align-items: start;
			flex-direction: column;
			gap: 1.5rem;
		}

		.editorial-news__intro {
			max-width: 34rem;
		}
	}
</style>
