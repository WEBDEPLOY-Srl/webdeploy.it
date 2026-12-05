<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { logEarlyAccess } from '$lib/utils/logger';

	// Analytics goal for a confirmed signup (double opt-in complete), distinct
	// from the submit goal fired on the form page.
	const MATOMO_SIGNUP_CONFIRMED_GOAL_ID = 2;

	// Let the root layout queue its tracker setup before firing the goal.
	onMount(() => {
		const id = setTimeout(() => {
			window._paq = window._paq || [];
			window._paq.push(['trackGoal', MATOMO_SIGNUP_CONFIRMED_GOAL_ID]);
			logEarlyAccess.log('Matomo signup-confirmed goal fired', MATOMO_SIGNUP_CONFIRMED_GOAL_ID);
		}, 0);
		return () => clearTimeout(id);
	});
</script>

<Seo title={t('earlyAccess.confirmed.title')} description={t('earlyAccess.confirmed.subtitle')} noindex />

<div class="utility-page early-confirmed-page">
	<section class="early-confirmed-wrap" aria-labelledby="confirmed-title">
		<div class="early-confirmed-heading">
			<p class="early-confirmed-status" aria-hidden="true">
				<span class="early-confirmed-status__pixel" aria-hidden="true"></span>
				<span class="early-confirmed-status__check" aria-hidden="true">✓</span>
			</p>
			<h1 id="confirmed-title">{t('earlyAccess.confirmed.title')}</h1>
			<p class="early-confirmed-lead">{t('earlyAccess.confirmed.subtitle')}</p>
		</div>

		<div class="early-confirmed-next">
			<h2>{t('earlyAccess.confirmed.nextTitle')}</h2>
			<ul>
				{#each tObj<string[]>('earlyAccess.confirmed.next') ?? [] as step}
					<li><span class="early-confirmed-next__pixel" aria-hidden="true"></span>{step}</li>
				{/each}
			</ul>
		</div>

		<div class="early-confirmed-action">
			<a href="https://inwd.org">{t('earlyAccess.confirmed.cta')}</a>
			<p>{t('earlyAccess.confirmed.tagline')}</p>
		</div>
	</section>
</div>

<style>
	.early-confirmed-page {
		--ec-accent: var(--color-primary, #934844);
		--ec-ink: var(--color-text-heading, #172d40);
		--ec-muted: var(--color-text-body, #435a68);
		--ec-rule: var(--color-border-default, #dce3e0);
		--ec-soft: var(--color-surface-dark, #f4f7f5);
		padding: clamp(4rem, 8vw, 7rem) 0 clamp(5rem, 9vw, 8rem);
		color: var(--ec-ink);
		font-family: var(--font-sans);
	}

	.early-confirmed-wrap {
		width: min(100% - 2.5rem, 67rem);
		margin-inline: auto;
	}

	.early-confirmed-heading {
		position: relative;
		max-width: 54rem;
		padding: 0 0 clamp(2.5rem, 5vw, 4rem);
		border-bottom: 1px solid var(--ec-rule);
	}

	.early-confirmed-status {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin: 0 0 1.25rem;
		color: var(--ec-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.early-confirmed-status__pixel {
		width: 0.55rem;
		height: 0.55rem;
		background: #547b61;
		box-shadow: 0.2rem 0.2rem 0 #d1ad75;
	}

	.early-confirmed-status__check {
		color: #547b61;
		font-size: 0.9rem;
		font-weight: 700;
	}

	.early-confirmed-heading h1 {
		max-width: 11ch;
		margin: 0;
		color: var(--ec-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(3.6rem, 7vw, 6.1rem);
		font-weight: 600;
		letter-spacing: -0.052em;
		line-height: 0.88;
		text-wrap: balance;
	}

	.early-confirmed-lead {
		max-width: 46rem;
		margin: 1.5rem 0 0;
		color: var(--ec-muted);
		font-size: clamp(1.05rem, 1.5vw, 1.2rem);
		line-height: 1.7;
	}

	.early-confirmed-next {
		max-width: 53rem;
		padding: clamp(2.5rem, 5vw, 4rem) 0;
		border-bottom: 1px solid var(--ec-rule);
	}

	.early-confirmed-next h2 {
		margin: 0 0 1.5rem;
		color: var(--ec-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(2rem, 3.4vw, 2.9rem);
		font-weight: 600;
		letter-spacing: -0.025em;
		line-height: 1;
	}

	.early-confirmed-next ul {
		display: grid;
		gap: 1.15rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.early-confirmed-next li {
		display: grid;
		grid-template-columns: 0.55rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.9rem;
		color: var(--ec-muted);
		font-size: 0.98rem;
		line-height: 1.7;
	}

	.early-confirmed-next__pixel {
		width: 0.45rem;
		height: 0.45rem;
		background: var(--ec-accent);
		box-shadow: 0.2rem 0.2rem 0 #d1ad75;
	}

	.early-confirmed-action {
		padding-top: clamp(2.5rem, 5vw, 3.75rem);
	}

	.early-confirmed-action a {
		display: inline-flex;
		min-height: 3.25rem;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.25rem;
		border: 1px solid var(--ec-ink);
		background: var(--ec-ink);
		box-shadow: 0.3rem 0.3rem 0 #d1ad75;
		color: #fff;
		font-size: 0.92rem;
		font-weight: 550;
		line-height: 1.35;
		text-decoration: none;
		transition: transform 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
	}

	.early-confirmed-action a:hover {
		transform: translate(2px, 2px);
		border-color: var(--ec-accent);
		background: var(--ec-accent);
		box-shadow: 0.15rem 0.15rem 0 #d1ad75;
	}

	.early-confirmed-action p {
		margin: 1.5rem 0 0;
		color: var(--ec-muted);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: 1.45rem;
		font-style: italic;
		line-height: 1.2;
	}

	.early-confirmed-page a:focus-visible {
		outline: 2px solid var(--ec-accent);
		outline-offset: 4px;
	}

	@media (max-width: 40rem) {
		.early-confirmed-wrap {
			width: min(100% - 2rem, 38rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.early-confirmed-action a {
			transition: none;
		}
	}
</style>
