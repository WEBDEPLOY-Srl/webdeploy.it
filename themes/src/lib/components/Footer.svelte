<script lang="ts">
	import { t } from '$lib/i18n';
	import { consent } from '$lib/stores/consent.svelte';

	const groups = [
		{ title: 'footer.product', links: [
			{ href: '/totem', label: 'nav.kiosk' },
			{ href: '/services', label: 'nav.services' },
			{ href: '/services/linux-workstations', label: 'nav.linuxMigration' },
			{ href: '/services/backup', label: 'nav.backup' },
			{ href: '/services/consulting', label: 'services.cards.consulting.title' },
			{ href: '/news', label: 'nav.news' }
		] },
		{ title: 'footer.resources', links: [
			{ href: '/newsletter', label: 'footer.newsletter', rel: 'external', reload: true },
			{ href: '/developer-manifesto', label: 'nav.manifesto' },
			{ href: 'https://github.com/WEBDEPLOY-Srl/webdeploy.it', label: 'footer.sourceCode', rel: 'external noopener' }
		] },
		{ title: 'footer.company', links: [
			{ href: '/contacts', label: 'nav.contacts' },
			{ href: 'mailto:careers@webdeploy.it', label: 'footer.careers' },
			{ href: '/privacy', label: 'footer.privacy' },
			{ href: '/security', label: 'footer.security', rel: 'external', reload: true }
		] }
	];
</script>

<footer class="site-footer" id="footer">
	<div class="footer-inner">
		<div class="footer-columns">
			<div class="footer-intro">
				<img class="footer-mark" src="/wd-wordmark.png" width="339" height="157" alt="WEBDEPLOY™" loading="lazy" />
				<p class="tagline">{t('footer.tagline')}</p>
				<p>{t('footer.description')}</p>
				<a href="mailto:info@webdeploy.it">info@webdeploy.it</a>
			</div>

			{#each groups as group, index (group.title)}
				<nav aria-labelledby={'footer-group-' + index} class:product={index === 0}>
					<h2 id={'footer-group-' + index}>{t(group.title)}</h2>
					<ul>
						{#each group.links as link (link.href)}
							<li><a href={link.href} rel={link.rel} data-sveltekit-reload={link.reload ? '' : undefined}>{t(link.label)}</a></li>
						{/each}
						{#if group.title === 'footer.company'}
							<li><button type="button" onclick={(event) => consent.openSettings(event.currentTarget)}>{t('footer.cookieSettings')}</button></li>
						{/if}
					</ul>
				</nav>
			{/each}
		</div>

		<div class="footer-legal">
			<div>
				<p>{t('footer.registeredOffice')}: Parma, Via Puccini 15, 43123</p>
				<p>PEC: legal@pec.webdeploy.it | P.IVA: IT02993340344 | SDI: 3RQHC04 | REA: PR-283022</p>
				<p>{t('footer.shareCapital')}</p>
			</div>
			<div>
				<p>{t('footer.copyright')}</p>
				<p>{t('footer.trademarks')}</p>
			</div>
		</div>
	</div>
</footer>

<style>
	.site-footer {
		color: var(--home-ink);
		background: var(--home-soft);
		border-top: 1px solid var(--home-rule-color);
		font: 400 .9375rem/1.5 var(--font-sans);
		padding: 0;
	}
	.footer-inner {
		width: min(100%, 100rem);
		margin: auto;
		padding: clamp(1.75rem, 3vw, 3rem) clamp(1.25rem, 4.8vw, 5rem) max(1.25rem, env(safe-area-inset-bottom));
	}
	.footer-columns {
		display: grid;
		grid-template-columns: minmax(13rem, 1.5fr) repeat(3, minmax(0, 1fr));
		align-items: start;
		gap: 1rem clamp(1.25rem, 3.5vw, 3.5rem);
	}
	.footer-intro {max-width: 30ch;}
	.footer-mark {display: block; width: 4.25rem; height: auto; margin-bottom: .55rem;}
	.footer-intro p {margin: 0; color: var(--home-muted);}
	.footer-intro .tagline {color: var(--home-ink); margin-bottom: .35rem;}
	.footer-intro > a {margin-top: .35rem; text-decoration: underline; text-underline-offset: .2em;}
	h2 {font: 400 1.45rem/1.1 'Cormorant Garamond', Georgia, serif; margin: 0 0 .4rem;}
	ul {list-style: none; padding: 0; margin: 0;}
	a, button {display: inline-flex; align-items: center; min-height: 2rem; color: inherit; line-height: 1.35;}
	button {cursor: pointer;}
	a:hover, button:hover {color: var(--home-accent); text-decoration: underline; text-underline-offset: .2em;}
	a:focus-visible, button:focus-visible {outline: 2px solid #256b78; outline-offset: 2px;}
	.footer-legal {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		flex-wrap: wrap;
		column-gap: 2rem;
		row-gap: .5rem;
		border-top: 1px solid var(--home-rule-color);
		margin-top: clamp(1.25rem, 2.4vw, 2rem);
		padding-top: 1rem;
		font-size: .8125rem;
		line-height: 1.55;
		color: var(--home-muted);
		overflow-wrap: anywhere;
	}
	.footer-legal p {margin: 0;}
	@media (max-width: 56rem) {
		.footer-columns {grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 1.25rem;}
		.footer-intro {grid-column: 1 / -1; max-width: 46ch;}
	}
	@media (max-width: 48rem), (pointer: coarse) {
		a, button {min-height: 2.75rem;}
	}
	@media (max-width: 36rem) {
		.footer-columns {grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start;}
		.product {grid-row: 2 / span 2;}
		.footer-legal {display: grid; gap: .65rem;}
	}
</style>
