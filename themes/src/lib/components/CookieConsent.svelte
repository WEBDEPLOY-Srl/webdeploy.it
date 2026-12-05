<script lang="ts">
	import { t } from '$lib/i18n';
	import { browser } from '$app/env';
	import { consent } from '$lib/stores/consent.svelte';
	import { loadMetaPixel } from '$lib/utils/metaPixel';
	let dialog = $state<HTMLDivElement>();

	$effect(() => {
		if (consent.settingsOpen) dialog?.focus();
	});

	function accept() {
		consent.set('granted');
		window.fbq?.('consent', 'grant');
		loadMetaPixel();
		consent.closeSettings();
	}
	function reject() {
		consent.set('denied');
		window.fbq?.('consent', 'revoke');
		consent.closeSettings();
	}
	function handleEscape(event: KeyboardEvent) {
		if (event.key === 'Escape' && consent.settingsOpen) consent.closeSettings();
	}
</script>

<svelte:window onkeydown={handleEscape} />

{#if browser && (consent.marketing === null || consent.settingsOpen)}
	<div
		class="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6"
		bind:this={dialog}
		tabindex="-1"
		role="dialog"
		aria-live="polite"
		aria-label={t('consent.title')}
	>
		<div
			class="home-consent card-retro bg-surface-dark max-w-4xl mx-auto p-6 flex flex-col md:flex-row md:items-center gap-4"
		>
			<div class="flex-1">
				<p class="text-sm font-display uppercase text-primary mb-1">{t('consent.title')}</p>
				<p class="text-sm text-slate-400 leading-relaxed">{@html t('consent.body')}</p>
			</div>
			<div class="flex flex-wrap gap-3">
				{#if consent.settingsOpen}
					<button type="button" onclick={() => consent.closeSettings()} class="btn-retro-secondary px-4 py-2 text-sm font-mono">
						{t('consent.close')}
					</button>
				{/if}
				<button type="button" onclick={reject} class="btn-retro-secondary px-4 py-2 text-sm font-mono">
					{t('consent.reject')}
				</button>
				<button type="button" onclick={accept} class="btn-retro-primary px-4 py-2 text-sm font-mono">
					{t('consent.accept')}
				</button>
			</div>
		</div>
	</div>
{/if}
