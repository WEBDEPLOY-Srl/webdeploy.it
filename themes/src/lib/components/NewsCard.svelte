<script lang="ts">
	import { t } from '$lib/i18n';

	interface Props {
		title: string;
		date: string;
		dateTime: string;
		image: string;
		imageAlt?: string;
		href: string;
		description?: string;
		featured?: boolean;
		portrait?: boolean;
	}

	let {
		title,
		date,
		dateTime,
		image,
		imageAlt = title,
		href,
		description,
		featured = false,
		portrait = false
	}: Props = $props();
</script>

<article
	class="news-card"
	class:news-card--featured={featured}
	class:news-card--portrait={portrait}
>
	<a href={href} class="news-card__link">
		<div class="news-card__image">
			<img src={image} alt={imageAlt} loading="lazy" decoding="async" />
		</div>
		<div class="news-card__copy">
			<p class="news-card__date"><time datetime={dateTime}>{date}</time></p>
			<h2>{title}</h2>
			{#if description}
				<p class="news-card__description">{description}</p>
			{/if}
			<span class="news-card__more">{t('news.readMore')}</span>
		</div>
	</a>
</article>

<style>
	.news-card {
		grid-column: span 8;
		min-width: 0;
		color: var(--editorial-ink, #172d40);
		font-family: var(--font-sans);
	}

	.news-card--featured {
		grid-column: 1 / -1;
	}

	.news-card__link {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(17rem, 0.7fr);
		align-items: center;
		gap: clamp(1.5rem, 4vw, 4rem);
		color: inherit;
		text-decoration: none;
	}

	.news-card--featured .news-card__link {
		grid-template-columns: minmax(0, 1.25fr) minmax(18rem, 0.75fr);
	}

	.news-card__image {
		overflow: hidden;
		aspect-ratio: 3 / 2;
		background: var(--editorial-soft, #f0efe8);
	}

	.news-card__image img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 420ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.news-card--portrait .news-card__link {
		grid-template-columns: minmax(12rem, 0.72fr) minmax(0, 1fr);
		align-items: stretch;
	}

	.news-card--portrait .news-card__image {
		aspect-ratio: 4 / 5;
	}

	.news-card--portrait .news-card__image img {
		object-fit: cover;
	}

	.news-card__copy {
		padding-block: 0.75rem;
	}

	.news-card__date {
		margin: 0 0 1rem;
		color: var(--editorial-accent, #934844);
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.75rem;
		letter-spacing: 0.025em;
	}

	.news-card h2 {
		margin: 0;
		color: var(--editorial-ink, #172d40);
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(2rem, 3vw, 3.2rem);
		font-weight: 500;
		letter-spacing: -0.025em;
		line-height: 1.02;
		text-wrap: pretty;
		transition: color 160ms ease;
	}

	.news-card--featured h2 {
		font-size: clamp(2.75rem, 5.2vw, 4.8rem);
		line-height: 0.98;
	}

	.news-card__description {
		max-width: 39rem;
		margin: 1.2rem 0 1.35rem;
		color: var(--editorial-muted, #4b5f6c);
		font-size: 0.98rem;
		line-height: 1.72;
	}

	.news-card__more {
		color: var(--editorial-ink, #172d40);
		font-size: 0.9rem;
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--editorial-accent, #934844);
		text-underline-offset: 0.35rem;
	}

	.news-card__link:hover .news-card__image img {
		transform: scale(1.025);
	}

	.news-card__link:hover h2 {
		color: var(--editorial-accent, #934844);
	}

	.news-card__link:focus-visible {
		outline: 3px solid var(--editorial-accent, #934844);
		outline-offset: 0.5rem;
	}

	@media (max-width: 64rem) {
		.news-card,
		.news-card--featured {
			grid-column: 1 / -1;
		}

		.news-card__link,
		.news-card--featured .news-card__link {
			grid-template-columns: minmax(0, 1.05fr) minmax(16rem, 0.95fr);
		}

		.news-card--featured h2 {
			font-size: clamp(2.5rem, 5vw, 4rem);
		}
	}

	@media (max-width: 42rem) {
		.news-card__link,
		.news-card--featured .news-card__link,
		.news-card--portrait .news-card__link {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}

		.news-card__image,
		.news-card--featured .news-card__image {
			aspect-ratio: 4 / 3;
		}

		.news-card--portrait .news-card__image {
			aspect-ratio: 4 / 5;
		}

		.news-card__copy {
			padding-block: 0.25rem;
		}

		.news-card--featured h2 {
			font-size: clamp(2.6rem, 11vw, 3.6rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.news-card__image img {
			transition: none;
		}
	}
</style>
