<script lang="ts">
	import { t } from '$lib/i18n';
	import { locale } from '$lib/stores/locale.svelte';
	import { browser } from '$app/env';
	import { logEarlyAccess } from '$lib/utils/logger';
	import { fireGoogleAdsConversion } from '$lib/utils/googleAds';
	import { trackMetaEvent } from '$lib/utils/metaPixel';

	// Lead-capture webhook: a single submit kicks off email double opt-in and
	// records the signup goal server-side.
	const ENDPOINT = 'https://n8n.webdeploy.it/webhook/early-access';

	let email = $state('');
	let name = $state('');
	let company = $state('');
	let role = $state(''); // '' | 'A' | 'B' | 'C'
	let consent = $state(false);
	let website = $state(''); // honeypot: real users leave this empty
	let status = $state<'idle' | 'sending' | 'ok' | 'error'>('idle');
	let errorKind = $state<'validation' | 'submit'>('validation');

	// Element refs for focus management (WCAG 2.1 AA: status messages + focus order).
	let emailEl = $state<HTMLInputElement | null>(null);
	let consentEl = $state<HTMLInputElement | null>(null);
	let successEl = $state<HTMLElement | null>(null);

	// Move focus to the confirmation once it renders: the form that held focus is
	// unmounted on success, so without this a keyboard/screen-reader user gets no
	// signal that the signup — the primary conversion — succeeded.
	$effect(() => {
		if (status === 'ok') successEl?.focus();
	});

	function utm(): Record<string, string> {
		if (!browser) return {};
		const p = new URLSearchParams(location.search);
		return {
			utm_source: p.get('utm_source') ?? '',
			utm_medium: p.get('utm_medium') ?? '',
			utm_campaign: p.get('utm_campaign') ?? '',
			utm_content: p.get('utm_content') ?? ''
		};
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		// Honeypot tripped: drop silently, never reveal the trap to bots.
		if (website) {
			logEarlyAccess.warn('Honeypot tripped, submission dropped');
			return;
		}
		if (!email || !consent) {
			status = 'error';
			errorKind = 'validation';
			logEarlyAccess.warn('Client validation failed', { hasEmail: !!email, consent });
			(!email ? emailEl : consentEl)?.focus();
			return;
		}

		status = 'sending';
		const utmData = utm();
		const payload = {
			email,
			name,
			company,
			role,
			consent,
			locale: locale.current,
			...utmData,
			page: browser ? location.pathname : '/early-access'
		};
		logEarlyAccess.log('Submitting early-access signup', {
			role: role || 'unset',
			locale: locale.current,
			utm_source: utmData.utm_source || 'none'
		});

		const started = browser ? performance.now() : 0;
		try {
			const res = await fetch(ENDPOINT, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			const ms = browser ? Math.round(performance.now() - started) : 0;
			logEarlyAccess.log(`Webhook responded ${res.status} in ${ms}ms`);
			if (!res.ok) throw new Error(`webhook ${res.status}`);
			status = 'ok';
			if (browser) {
				// Best-effort client-side submit goal; the authoritative goal is recorded
				// server-side (this survives ad-blockers that drop the client tag).
				window._paq?.push(['trackGoal', 1]);
				// Fire the ads conversion on submit, not on the confirmation page: the
				// confirmation redirect isn't controllable and the click id is freshest
				// on this landing page. Gated/no-op until GOOGLE_ADS is set.
				fireGoogleAdsConversion();
				// Meta pixel Lead (no-op unless marketing consent granted + pixel loaded).
				trackMetaEvent('Lead', { content_name: 'early-access' });
			}
		} catch (err) {
			status = 'error';
			errorKind = 'submit';
			logEarlyAccess.error('Early-access submit failed', err);
		}
	}
</script>

{#if status === 'ok'}
	<div
		bind:this={successEl}
		role="status"
		tabindex="-1"
		class="ea-form-success"
	>
		<p class="ea-form-success__title">
			<span class="ea-form-success__mark" aria-hidden="true">✓</span>
			{t('earlyAccess.form.successTitle')}
		</p>
		<p>{t('earlyAccess.form.success')}</p>
	</div>
{:else}
	<form onsubmit={submit} class="ea-form" novalidate aria-busy={status === 'sending'}>
		<div class="ea-form__grid">
			<label class="ea-form__field ea-form__field--wide">
				<span>{t('earlyAccess.form.email')} <span class="ea-form__required">*</span></span>
				<input
					type="email"
					bind:this={emailEl}
					bind:value={email}
					required
					autocomplete="email"
					placeholder={t('earlyAccess.form.emailPlaceholder')}
					aria-invalid={status === 'error' && errorKind === 'validation' && !email}
					aria-describedby={status === 'error' ? 'ea-form-error' : undefined}
					class="ea-form__input"
				/>
			</label>

			<label class="ea-form__field">
				<span>{t('earlyAccess.form.name')}</span>
				<input type="text" bind:value={name} autocomplete="name" class="ea-form__input" />
			</label>

			<label class="ea-form__field">
				<span>{t('earlyAccess.form.company')}</span>
				<input type="text" bind:value={company} autocomplete="organization" class="ea-form__input" />
			</label>

			<label class="ea-form__field ea-form__field--wide">
				<span>{t('earlyAccess.form.rolePlaceholder')}</span>
				<select bind:value={role} class="ea-form__input ea-form__select">
					<option value="">{t('earlyAccess.form.rolePlaceholder')}</option>
					<option value="A">{t('earlyAccess.form.roleA')}</option>
					<option value="B">{t('earlyAccess.form.roleB')}</option>
					<option value="C">{t('earlyAccess.form.roleC')}</option>
				</select>
			</label>
		</div>

		<!-- Honeypot: visually hidden, off keyboard/AT flow. -->
		<div class="ea-form__honeypot" aria-hidden="true">
			<label>
				Website
				<input type="text" bind:value={website} tabindex="-1" autocomplete="off" />
			</label>
		</div>

		<label class="ea-form__consent">
			<input
				type="checkbox"
				bind:this={consentEl}
				bind:checked={consent}
				required
				aria-invalid={status === 'error' && errorKind === 'validation' && !consent}
				aria-describedby={status === 'error' ? 'ea-form-error' : undefined}
				class="ea-form__checkbox"
			/>
			<span>{@html t('earlyAccess.form.consent')}</span>
		</label>

		{#if status === 'error'}
			<p id="ea-form-error" class="ea-form__error" role="alert">
				{errorKind === 'submit' ? t('earlyAccess.form.errorSubmit') : t('earlyAccess.form.error')}
			</p>
		{/if}

		<button type="submit" disabled={status === 'sending'} class="ea-form__submit">
			{status === 'sending' ? t('earlyAccess.form.sending') : t('earlyAccess.form.submit')}
		</button>

		<p class="ea-form__note">{@html t('earlyAccess.form.gdprNote')}</p>
	</form>
{/if}

<style>
	.ea-form {
		--ea-form-accent: var(--color-primary, #934844);
		--ea-form-ink: var(--color-text-heading, #172d40);
		--ea-form-muted: var(--color-text-body, #435a68);
		--ea-form-rule: var(--color-border-default, #dce3e0);
		color: var(--ea-form-ink);
		font-family: var(--font-sans);
	}

	.ea-form__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.2rem 1rem;
	}

	.ea-form__field {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 0.5rem;
		color: var(--ea-form-muted);
		font-size: 0.78rem;
		font-weight: 550;
		line-height: 1.5;
	}

	.ea-form__field--wide {
		grid-column: 1 / -1;
	}

	.ea-form__required {
		color: var(--ea-form-accent);
	}

	.ea-form__input {
		box-sizing: border-box;
		width: 100%;
		min-height: 3rem;
		padding: 0.7rem 0.8rem;
		border: 1px solid var(--ea-form-rule);
		border-radius: 0;
		background: var(--color-background-dark, #fff);
		color: var(--ea-form-ink);
		font-family: var(--font-sans);
		font-size: 0.92rem;
		font-weight: 400;
		line-height: 1.4;
	}

	.ea-form__input::placeholder {
		color: #687a83;
		opacity: 1;
	}

	.ea-form__input[aria-invalid='true'] {
		border-color: #a43f37;
	}

	.ea-form__input:focus-visible {
		border-color: var(--ea-form-accent);
		outline: 2px solid var(--ea-form-accent);
		outline-offset: 2px;
	}

	.ea-form__select {
		color: var(--ea-form-ink);
		cursor: pointer;
	}

	.ea-form__select option {
		background: #fff;
		color: var(--ea-form-ink);
	}

	.ea-form__honeypot {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		clip-path: inset(50%);
	}

	.ea-form__consent {
		display: flex;
		align-items: flex-start;
		gap: 0.7rem;
		margin-top: 1.35rem;
		color: var(--ea-form-muted);
		font-size: 0.84rem;
		line-height: 1.65;
	}

	.ea-form__checkbox {
		width: 1rem;
		height: 1rem;
		flex: none;
		margin: 0.2rem 0 0;
		accent-color: var(--ea-form-accent);
	}

	.ea-form__consent :global(a) {
		color: var(--ea-form-accent);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	.ea-form__consent :global(a:hover) {
		color: var(--ea-form-ink);
	}

	.ea-form__consent :global(a:focus-visible) {
		outline: 2px solid var(--ea-form-accent);
		outline-offset: 3px;
	}

	.ea-form__error {
		margin: 1rem 0 0;
		color: #9b332e;
		font-size: 0.88rem;
		line-height: 1.6;
	}

	.ea-form__submit {
		display: inline-flex;
		min-height: 3.2rem;
		align-items: center;
		justify-content: center;
		margin-top: 1.4rem;
		padding: 0.7rem 1.15rem;
		border: 1px solid var(--ea-form-ink);
		background: var(--ea-form-ink);
		color: #fff;
		font-family: var(--font-sans);
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1.4;
		text-align: left;
		cursor: pointer;
		transition: background-color 140ms ease, border-color 140ms ease;
	}

	.ea-form__submit:hover:not(:disabled) {
		border-color: var(--ea-form-accent);
		background: var(--ea-form-accent);
	}

	.ea-form__submit:disabled {
		cursor: wait;
		opacity: 0.6;
	}

	.ea-form__submit:focus-visible {
		outline: 2px solid var(--ea-form-accent);
		outline-offset: 3px;
	}

	.ea-form__note {
		max-width: 45rem;
		margin: 1rem 0 0;
		color: var(--ea-form-muted);
		font-size: 0.75rem;
		line-height: 1.65;
	}

	.ea-form-success {
		padding: clamp(1.5rem, 4vw, 2.5rem);
		border-left: 3px solid #547b61;
		background: var(--color-surface-dark, #f4f7f5);
		color: var(--color-text-body, #435a68);
		font-family: var(--font-sans);
	}

	.ea-form-success:focus {
		outline: 2px solid var(--color-primary, #934844);
		outline-offset: 4px;
	}

	.ea-form-success__title {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		margin: 0 0 0.65rem;
		color: var(--color-text-heading, #172d40);
		font-family: var(--font-display, 'Cormorant Garamond', Georgia, serif);
		font-size: 1.8rem;
		font-weight: 600;
		line-height: 1.1;
	}

	.ea-form-success__mark {
		color: #547b61;
		font-family: var(--font-sans);
		font-size: 1rem;
	}

	.ea-form-success > p:last-child {
		max-width: 38rem;
		margin: 0;
		font-size: 0.94rem;
		line-height: 1.65;
	}

	@media (max-width: 36rem) {
		.ea-form__grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.ea-form__field--wide {
			grid-column: auto;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ea-form__submit {
			transition: none;
		}
	}
</style>
