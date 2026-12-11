<script lang="ts">
	import { page } from '$app/state';
	import { t } from '$lib/i18n';

	// Raw error messages are not localized, so show the translated status copy instead.
	const statusKey = $derived(
		page.status === 404
			? 'notFound'
			: page.status === 500
				? 'serverError'
				: page.status === 403
					? 'forbidden'
					: 'generic'
	);
	const statusTitle = $derived(t(`error.${statusKey}Title`));
	const statusText = $derived(t(`error.${statusKey}Text`));
</script>

<svelte:head>
	<title>WEBDEPLOY - {t('error.pageTitle')} {page.status}</title>
</svelte:head>

<div class="utility-page error-page">
	<section class="error-page__layout" aria-labelledby="error-title">
		<div class="error-page__code" aria-hidden="true">{page.status}</div>
		<div class="error-page__copy">
			<p class="error-page__eyebrow">
				<span class="error-page__pixel" aria-hidden="true"></span>
				{t('error.codeLabel')}: {page.status}
			</p>
			<h1 id="error-title">{statusTitle}</h1>
			<p class="error-page__description">{statusText}</p>

			<div class="error-page__status">
				<p>{t('error.statusLine')}</p>
				<p>{statusTitle}</p>
			</div>

			<div class="error-page__actions">
				<a href="/">{t('error.returnHome')}</a>
				<button type="button" onclick={() => history.back()}>{t('error.goBack')}</button>
			</div>

			<p class="error-page__help">
				{t('error.needHelp')}
				<a href="mailto:info@webdeploy.it">info@webdeploy.it</a>
			</p>
		</div>
	</section>
</div>

<style>
	.error-page {
		--error-accent: var(--color-primary, #934844);
		--error-ink: var(--color-text-heading, #172d40);
		--error-muted: var(--color-text-body, #435a68);
		--error-rule: var(--color-border-default, #dce3e0);
		--error-soft: var(--color-surface-dark, #f4f7f5);
		display: flex;
		min-height: min(78vh, 58rem);
		align-items: center;
		padding: clamp(4rem, 8vw, 7rem) 0;
		color: var(--error-ink);
		font-family: var(--font-sans);
	}

	.error-page__layout {
		display: grid;
		grid-template-columns: minmax(10rem, 0.72fr) minmax(0, 1.3fr);
		align-items: center;
		gap: clamp(2rem, 6vw, 6rem);
		width: min(100% - 2.5rem, 76rem);
		margin-inline: auto;
	}

	.error-page__code {
		color: var(--error-accent);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(8rem, 19vw, 16rem);
		font-weight: 600;
		letter-spacing: -0.085em;
		line-height: 0.72;
	}

	.error-page__copy {
		max-width: 44rem;
	}

	.error-page__eyebrow {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0 0 1.2rem;
		color: var(--error-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.error-page__pixel {
		width: 0.6rem;
		height: 0.6rem;
		background: var(--error-accent);
		box-shadow: 0.25rem 0.25rem 0 #d1ad75;
	}

	.error-page h1 {
		margin: 0;
		color: var(--error-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(2.7rem, 5vw, 4.4rem);
		font-weight: 600;
		letter-spacing: -0.045em;
		line-height: 0.92;
		text-wrap: balance;
	}

	.error-page__description {
		max-width: 36rem;
		margin: 1.35rem 0 0;
		color: var(--error-muted);
		font-size: 1rem;
		line-height: 1.7;
	}

	.error-page__status {
		max-width: 32rem;
		margin-top: 2rem;
		padding: 1rem 1.2rem;
		border-left: 3px solid var(--error-accent);
		background: var(--error-soft);
	}

	.error-page__status p {
		margin: 0;
		color: var(--error-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		line-height: 1.7;
		overflow-wrap: anywhere;
	}

	.error-page__status p + p {
		margin-top: 0.35rem;
		color: var(--error-ink);
	}

	.error-page__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 2rem;
	}

	.error-page__actions a,
	.error-page__actions button {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		padding: 0.7rem 1rem;
		border: 1px solid var(--error-ink);
		background: var(--error-ink);
		color: #fff;
		font-family: var(--font-sans);
		font-size: 0.9rem;
		font-weight: 550;
		line-height: 1.3;
		text-decoration: none;
		cursor: pointer;
		transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
	}

	.error-page__actions button {
		background: transparent;
		color: var(--error-ink);
	}

	.error-page__actions a:hover {
		border-color: var(--error-accent);
		background: var(--error-accent);
	}

	.error-page__actions button:hover {
		border-color: var(--error-accent);
		background: var(--error-accent);
		color: #fff;
	}

	.error-page__help {
		margin: 1.5rem 0 0;
		color: var(--error-muted);
		font-size: 0.85rem;
		line-height: 1.6;
	}

	.error-page__help a {
		color: var(--error-accent);
		font-weight: 550;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}

	.error-page a:focus-visible,
	.error-page button:focus-visible {
		outline: 2px solid var(--error-accent);
		outline-offset: 4px;
	}

	@media (max-width: 46rem) {
		.error-page {
			min-height: 65vh;
		}

		.error-page__layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 2.5rem;
			width: min(100% - 2rem, 38rem);
		}

		.error-page__code {
			font-size: clamp(7rem, 25vw, 10rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.error-page__actions a,
		.error-page__actions button {
			transition: none;
		}
	}
</style>
