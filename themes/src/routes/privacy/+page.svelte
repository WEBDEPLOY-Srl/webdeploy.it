<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { logPrivacy } from '$lib/utils/logger';

	// Get opt-out translations
	type OptOutSettings = {
		OptOutComplete: string;
		OptOutCompleteBis: string;
		YouMayOptOut2: string;
		YouMayOptOut3: string;
		OptOutErrorNoCookies: string;
		OptOutErrorNotHttps: string;
		YouAreNotOptedOut: string;
		UncheckToOptOut: string;
		YouAreOptedOut: string;
		CheckToOptIn: string;
	};

	const settings = {
		showIntro: true,
		divId: 'matomo-opt-out',
		useSecureCookies: true,
		cookiePath: null as string | null,
		cookieDomain: null as string | null,
		cookieSameSite: 'Lax'
	};

	let widgetReady = $state(false);

	// Re-render the widget when the locale changes; its HTML lives outside the Svelte template.
	$effect(() => {
		const strings = tObj<OptOutSettings>('privacy.optOut');
		if (!widgetReady || !strings) return;
		(window as any).showOptOutContent((window as any).MatomoConsent.hasConsent());
	});

	// Initialize Matomo opt-out widget
	onMount(() => {
		if (!browser) return;

		// Define MatomoConsent on window
		(window as any).MatomoConsent = {
			cookiesDisabled: !navigator || !navigator.cookieEnabled,
			CONSENT_COOKIE_NAME: 'mtm_consent',
			CONSENT_REMOVED_COOKIE_NAME: 'mtm_consent_removed',
			cookieIsSecure: false,
			useSecureCookies: true,
			cookiePath: '',
			cookieDomain: '',
			cookieSameSite: 'Lax',
			init: function (
				useSecureCookies: boolean,
				cookiePath: string,
				cookieDomain: string,
				cookieSameSite: string
			) {
				this.useSecureCookies = useSecureCookies;
				this.cookiePath = cookiePath;
				this.cookieDomain = cookieDomain;
				this.cookieSameSite = cookieSameSite;
				if (useSecureCookies && location.protocol !== 'https:') {
					logPrivacy.log('Cannot use secure cookies on http');
				} else {
					this.cookieIsSecure = useSecureCookies;
				}
			},
			hasConsent: function () {
				const consentCookie = this.getCookie(this.CONSENT_COOKIE_NAME);
				const removedCookie = this.getCookie(this.CONSENT_REMOVED_COOKIE_NAME);
				if (!consentCookie && !removedCookie) {
					return true;
				}
				if (removedCookie && consentCookie) {
					this.setCookie(this.CONSENT_COOKIE_NAME, '', -129600000);
					return false;
				}
				return consentCookie || consentCookie !== 0;
			},
			consentGiven: function () {
				this.setCookie(this.CONSENT_REMOVED_COOKIE_NAME, '', -129600000);
				this.setCookie(this.CONSENT_COOKIE_NAME, new Date().getTime(), 946080000000);
			},
			consentRevoked: function () {
				this.setCookie(this.CONSENT_COOKIE_NAME, '', -129600000);
				this.setCookie(this.CONSENT_REMOVED_COOKIE_NAME, new Date().getTime(), 946080000000);
			},
			getCookie: function (cookieName: string) {
				const cookiePattern = new RegExp('(^|;)[ ]*' + cookieName + '=([^;]*)');
				const cookieMatch = cookiePattern.exec(document.cookie);
				return cookieMatch ? window.decodeURIComponent(cookieMatch[2]) : 0;
			},
			setCookie: function (cookieName: string, value: string | number, msToExpire: number) {
				const expiryDate = new Date();
				expiryDate.setTime(new Date().getTime() + msToExpire);
				document.cookie =
					cookieName +
					'=' +
					window.encodeURIComponent(value) +
					(msToExpire ? ';expires=' + expiryDate.toUTCString() : '') +
					';path=' +
					(this.cookiePath || '/') +
					(this.cookieDomain ? ';domain=' + this.cookieDomain : '') +
					(this.cookieIsSecure ? ';secure' : '') +
					';SameSite=' +
					this.cookieSameSite;
				if (
					(!msToExpire || msToExpire >= 0) &&
					this.getCookie(cookieName) !== String(value)
				) {
					logPrivacy.log('Error setting cookie: ' + cookieName);
				}
			}
		};

		// Show content function
		function showContent(consent: boolean, errorMessage: string | null = null) {
			const errorBlock = '<p class="text-red-500 font-bold">';
			const div = document.getElementById(settings.divId);
			// Read at call time so the checkbox handlers also use the current locale.
			const strings = tObj<OptOutSettings>('privacy.optOut');
			if (!strings) return;

			if (!div) {
				logPrivacy.log('Opt-out div not found');
				return;
			}

			if (!navigator || !navigator.cookieEnabled) {
				div.innerHTML = errorBlock + strings.OptOutErrorNoCookies + '</p>';
				return;
			}
			if (location.protocol !== 'https:') {
				div.innerHTML = errorBlock + strings.OptOutErrorNotHttps + '</p>';
				return;
			}
			if (errorMessage !== null) {
				div.innerHTML = errorBlock + errorMessage + '</p>';
				return;
			}

			let content = '';
			if (consent) {
				if (settings.showIntro) {
					content += '<p>' + strings.YouMayOptOut2 + ' ' + strings.YouMayOptOut3 + '</p>';
				}
				content +=
					'<input onclick="window.MatomoConsent.consentRevoked();window.showOptOutContent(false);" id="trackVisits" type="checkbox" checked="checked" />';
				content +=
					'<label for="trackVisits"><strong><span>' +
					strings.YouAreNotOptedOut +
					' ' +
					strings.UncheckToOptOut +
					'</span></strong></label>';
			} else {
				if (settings.showIntro) {
					content += '<p>' + strings.OptOutComplete + ' ' + strings.OptOutCompleteBis + '</p>';
				}
				content +=
					'<input onclick="window.MatomoConsent.consentGiven();window.showOptOutContent(true);" id="trackVisits" type="checkbox" />';
				content +=
					'<label for="trackVisits"><strong><span>' +
					strings.YouAreOptedOut +
					' ' +
					strings.CheckToOptIn +
					'</span></strong></label>';
			}
			div.innerHTML = content;
		}

		// Expose showContent globally for onclick handlers
		(window as any).showOptOutContent = showContent;

		// Initialize
		(window as any).MatomoConsent.init(
			settings.useSecureCookies,
			settings.cookiePath,
			settings.cookieDomain,
			settings.cookieSameSite
		);
		widgetReady = true;

		logPrivacy.log('Matomo opt-out widget initialized');
	});
</script>

<Seo title={t('privacy.title')} description={t('privacy.intro')} />

<div class="utility-page privacy-policy">
	<section class="privacy-policy__hero" aria-labelledby="privacy-title">
		<div class="privacy-policy__wrap privacy-policy__hero-layout">
			<div class="privacy-policy__hero-copy">
				<p class="privacy-policy__kicker" aria-hidden="true"><span></span></p>
				<h1 id="privacy-title">{t('privacy.title')}</h1>
				<p class="privacy-policy__intro">{t('privacy.intro')}</p>
			</div>
			<figure class="privacy-policy__art" aria-hidden="true">
				<img src="/design-art/audit-log.webp" alt="" width="700" height="700" />
			</figure>
		</div>
	</section>

	<div class="privacy-policy__wrap privacy-policy__body">
		<section id="analytics" class="privacy-policy__section" aria-labelledby="analytics-title">
			<h2 id="analytics-title">{t('privacy.analyticsTitle')}</h2>
			<p>{t('privacy.analyticsText')}</p>
			<ul>
				{#each tObj<string[]>('privacy.analyticsFeatures') ?? [] as feature}
					<li>{feature}</li>
				{/each}
			</ul>
		</section>

		<section id="analytics-opt-out" class="privacy-policy__section privacy-policy__section--opt-out" aria-labelledby="opt-out-title">
			<h2 id="opt-out-title">{t('privacy.optOutTitle')}</h2>
			<p>{t('privacy.optOutText')}</p>
			<div id="matomo-opt-out" class="privacy-opt-out__widget"></div>
		</section>

		<section id="data-collection" class="privacy-policy__section" aria-labelledby="data-title">
			<h2 id="data-title">{t('privacy.dataTitle')}</h2>
			<p>{t('privacy.dataText')}</p>
			<ul>
				{#each tObj<string[]>('privacy.dataItems') ?? [] as item}
					<li>{item}</li>
				{/each}
			</ul>
		</section>

		<section id="marketing" class="privacy-policy__section" aria-labelledby="marketing-title">
			<h2 id="marketing-title">{t('privacy.marketingTitle')}</h2>
			<p>{t('privacy.marketingText')}</p>
		</section>

		<section id="dpa" class="privacy-policy__section privacy-policy__section--dpa scroll-mt-24" aria-labelledby="dpa-title">
			<h2 id="dpa-title">{t('privacy.dpaTitle')}</h2>
			<p>{t('privacy.dpaText')}</p>
		</section>

		<section id="privacy-contact" class="privacy-policy__section" aria-labelledby="contact-title">
			<h2 id="contact-title">{t('privacy.contactTitle')}</h2>
			<p>{t('privacy.contactText')}</p>
			<a href="mailto:info@webdeploy.it">info@webdeploy.it</a>
		</section>
	</div>
</div>

<style>
	.privacy-policy {
		--privacy-accent: var(--color-primary, #934844);
		--privacy-ink: var(--color-text-heading, #172d40);
		--privacy-muted: var(--color-text-body, #435a68);
		--privacy-rule: var(--color-border-default, #dce3e0);
		--privacy-paper: var(--color-background-dark, #fff);
		--privacy-soft: var(--color-surface-dark, #f4f7f5);
		padding-bottom: clamp(4rem, 8vw, 7rem);
		color: var(--privacy-ink);
		font-family: var(--font-sans);
	}

	.privacy-policy__wrap {
		width: min(100% - 2.5rem, 70rem);
		margin-inline: auto;
	}

	.privacy-policy__hero {
		padding: clamp(4.5rem, 8vw, 7rem) 0 clamp(2.5rem, 5vw, 4rem);
		border-bottom: 1px solid var(--privacy-rule);
	}

	.privacy-policy__hero-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(12rem, 0.35fr);
		align-items: center;
		gap: clamp(2rem, 7vw, 7rem);
	}

	.privacy-policy__hero-copy {
		max-width: 50rem;
	}

	.privacy-policy__kicker {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin: 0 0 1rem;
		color: var(--privacy-muted);
		font-family: var(--font-mono, 'IBM Plex Mono', monospace);
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.privacy-policy__kicker span {
		width: 0.6rem;
		height: 0.6rem;
		background: var(--privacy-accent);
		box-shadow: 0.25rem 0.25rem 0 #d1ad75;
	}

	.privacy-policy h1 {
		margin: 0;
		color: var(--privacy-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(3.5rem, 7vw, 6rem);
		font-weight: 600;
		letter-spacing: -0.05em;
		line-height: 0.88;
		text-wrap: balance;
	}

	.privacy-policy__intro {
		max-width: 46rem;
		margin: 1.5rem 0 0;
		color: var(--privacy-muted);
		font-size: clamp(1.05rem, 1.45vw, 1.16rem);
		line-height: 1.75;
	}

	.privacy-policy__art {
		width: min(100%, 15rem);
		margin: 0 auto;
	}

	.privacy-policy__art img {
		display: block;
		width: 100%;
		height: auto;
	}

	.privacy-policy__body {
		max-width: min(100% - 2.5rem, 65rem);
		padding-top: clamp(1.5rem, 3vw, 2.5rem);
	}

	.privacy-policy__section {
		max-width: 55rem;
		padding: clamp(1.75rem, 3.5vw, 2.75rem) 0;
		border-bottom: 1px solid var(--privacy-rule);
		scroll-margin-top: 6rem;
	}

	.privacy-policy__section h2 {
		margin: 0 0 1rem;
		color: var(--privacy-ink);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: clamp(1.95rem, 3.2vw, 2.65rem);
		font-weight: 600;
		letter-spacing: -0.025em;
		line-height: 1;
		text-wrap: balance;
	}

	.privacy-policy__section p,
	.privacy-policy__section li {
		color: var(--privacy-muted);
		font-size: 0.96rem;
		line-height: 1.75;
	}

	.privacy-policy__section p {
		max-width: 52rem;
		margin: 0 0 1rem;
	}

	.privacy-policy__section p:last-child {
		margin-bottom: 0;
	}

	.privacy-policy__section ul {
		display: grid;
		gap: 0.5rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.privacy-policy__section li {
		position: relative;
		padding-left: 1.25rem;
	}

	.privacy-policy__section li::before {
		position: absolute;
		top: 0.7em;
		left: 0;
		width: 0.4rem;
		height: 0.4rem;
		background: var(--privacy-accent);
		content: '';
	}

	.privacy-policy__section a {
		color: var(--privacy-accent);
		font-weight: 550;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}

	.privacy-policy__section a:hover {
		color: var(--privacy-ink);
	}

	.privacy-opt-out__widget {
		max-width: 52rem;
		margin-top: 1.25rem;
		padding: 1.25rem 1.35rem;
		border-left: 3px solid var(--privacy-accent);
		background: var(--privacy-soft);
		color: var(--privacy-ink);
		font-size: 0.92rem;
		line-height: 1.65;
	}

	:global(.privacy-opt-out__widget p) {
		margin: 0 0 0.8rem;
		color: var(--privacy-muted);
	}

	:global(.privacy-opt-out__widget p:last-child) {
		margin-bottom: 0;
	}

	:global(.privacy-opt-out__widget input[type='checkbox']) {
		width: 1rem;
		height: 1rem;
		margin: 0 0.6rem 0 0;
		vertical-align: -0.1rem;
		accent-color: var(--privacy-accent);
	}

	:global(.privacy-opt-out__widget label) {
		color: var(--privacy-ink);
		cursor: pointer;
	}

	:global(.privacy-opt-out__widget strong) {
		font-weight: 550;
	}

	.privacy-policy a:focus-visible,
	:global(.privacy-opt-out__widget input:focus-visible) {
		outline: 2px solid var(--privacy-accent);
		outline-offset: 3px;
	}

	@media (max-width: 48rem) {
		.privacy-policy__wrap,
		.privacy-policy__body {
			width: min(100% - 2rem, 40rem);
		}

		.privacy-policy__hero-layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}

		.privacy-policy__art {
			width: min(100%, 12rem);
			margin: 0 0 0 auto;
		}
	}
</style>
