<script lang="ts">
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import { t } from '$lib/i18n';

	const groups = {
		products: {
			title: 'nav.products',
			items: [
				{ label: 'nav.kiosk', href: '/totem', icon: 'application', description: 'An interactive kiosk built around open source.' }
			]
		},
		services: {
			title: 'nav.services',
			items: [
				{ label: 'nav.managedInfra', href: 'https://inwd.org', icon: 'managed-host', description: 'Monitoring and maintenance for the hosts you already run.' },
				{ label: 'nav.linuxMigration', href: '/services/linux-workstations', icon: 'linux', description: 'Try a pilot workstation before your team switches.' },
				{ label: 'nav.backup', href: '/services/backup', icon: 'data-archive', description: 'Encrypt your backups and test a restore every month.' },
				{ label: 'services.cards.consulting.title', href: '/services/consulting', icon: 'people', description: 'Plan an open source adoption or migration with your team.' }
			]
		}
	} as const;
	type Group = keyof typeof groups;
	type Panel = Group | 'mobile';
	const mobileGroups: Group[] = ['services', 'products'];
	let open = $state<Panel | null>(null);
	let headerElement: HTMLElement;
	let panelElement: HTMLElement;
	let openTrigger: HTMLButtonElement | null = null;
	const shownGroups = $derived(open === 'mobile' ? mobileGroups : open ? [open] : []);

	function closePanel(restoreFocus = false) {
		const trigger = openTrigger;
		openTrigger = null;
		open = null;
		if (restoreFocus) trigger?.focus();
	}

	function togglePanel(which: Panel, trigger: HTMLButtonElement) {
		if (open === which) closePanel();
		else {
			openTrigger = trigger;
			open = which;
		}
	}

	async function enterPanel(which: Panel, event: KeyboardEvent) {
		if (event.key !== 'ArrowDown') return;
		event.preventDefault();
		event.stopPropagation();
		openTrigger = event.currentTarget as HTMLButtonElement;
		open = which;
		await tick();
		panelElement.querySelector<HTMLAnchorElement>('a')?.focus();
	}

	function handleKey(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			closePanel(true);
		} else if (panelElement.contains(document.activeElement) && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
			const links = Array.from(panelElement.querySelectorAll<HTMLAnchorElement>('a')).filter(link => link.offsetWidth > 0);
			const index = links.indexOf(document.activeElement as HTMLAnchorElement);
			if (index < 0) return;
			event.preventDefault();
			links[(index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
		}
	}

	function handleOutside(event: PointerEvent) {
		if (!headerElement.contains(event.target as Node)) closePanel();
	}

	$effect(() => {
		if (!open) return;
		document.addEventListener('pointerdown', handleOutside);
		document.addEventListener('keydown', handleKey);
		return () => {
			document.removeEventListener('pointerdown', handleOutside);
			document.removeEventListener('keydown', handleKey);
		};
	});

	onMount(() => {
		const breakpoint = matchMedia('(max-width: 819px)');
		const reset = () => closePanel();
		breakpoint.addEventListener('change', reset);
		return () => breakpoint.removeEventListener('change', reset);
	});
	afterNavigate(() => closePanel());
</script>

{#snippet servicesSummary()}
	<a class="home-navigation__summary" href="/services" aria-current={page.url.pathname === '/services' ? 'page' : undefined} onclick={() => closePanel()}>{t('nav.allServicesSummary')}</a>
{/snippet}

{#snippet trigger(group: Group)}
	<button class="home-navigation__explore" type="button" aria-expanded={open === group} aria-controls="home-navigation-panel"
		onclick={event => togglePanel(group, event.currentTarget)} onkeydown={event => enterPanel(group, event)}>
		{t(groups[group].title)} <span class="home-navigation__chevron" aria-hidden="true"></span>
	</button>
{/snippet}

<header class="home-navigation" bind:this={headerElement}
	onfocusout={event => { if (!headerElement.contains(event.relatedTarget as Node | null)) closePanel(); }}>
	<div class="home-navigation__bar">
		<a class="home-navigation__brand" href="/" aria-label="WEBDEPLOY home">
			<img src="/wd-wordmark.png" width="68" height="32" alt="" /><span>WEBDEPLOY</span>
		</a>
		<nav class="home-navigation__desktop" aria-label={t('nav.mainNavigation')}>
			{@render trigger('services')}
			{@render trigger('products')}
			<a href="/news" aria-current={page.url.pathname === '/news' ? 'page' : undefined}>{t('nav.news')}</a>
			<a href="/developer-manifesto" aria-current={page.url.pathname === '/developer-manifesto' ? 'page' : undefined}>{t('nav.manifesto')}</a>
			<a class="home-navigation__contact" href="/contacts" aria-current={page.url.pathname === '/contacts' ? 'page' : undefined}>{t('nav.contacts')}</a>
		</nav>
		<button class="home-navigation__toggle" type="button" aria-expanded={open === 'mobile'} aria-controls="home-navigation-panel"
			aria-label={t(open === 'mobile' ? 'nav.closeMenu' : 'nav.openMenu')}
			onclick={event => togglePanel('mobile', event.currentTarget)} onkeydown={event => enterPanel('mobile', event)}>
			Menu <span class="home-navigation__toggle-mark" aria-hidden="true"></span>
		</button>
	</div>
	<nav id="home-navigation-panel" class="home-navigation__panel" aria-labelledby="home-navigation-title"
		bind:this={panelElement} hidden={!open}>
		<div class="home-navigation__panel-inner">
			<div class="home-navigation__intro">
				<h2 id="home-navigation-title">{open === 'mobile' || !open ? 'Menu' : t(groups[open].title)}</h2>
				{#if open === 'services'}{@render servicesSummary()}{/if}
			</div>
			{#each shownGroups as key (key)}
				<section class="home-navigation__group" aria-label={t(groups[key].title)}>
					{#if open === 'mobile'}
						<h3>{t(groups[key].title)}</h3>
						{#if key === 'services'}{@render servicesSummary()}{/if}
					{/if}
					<div class="home-navigation__links">
						{#each groups[key].items as item (item.href)}
							<a class="home-navigation__directory-link" href={item.href} aria-current={page.url.pathname === item.href ? 'page' : undefined} onclick={() => closePanel()}>
								<span class="home-navigation__icon" aria-hidden="true"><img src={'/design-art/' + item.icon + '.webp'} alt="" width="80" height="80" /></span>
								<span class="home-navigation__link-copy">
									<span class="home-navigation__link-title">{t(item.label)}</span>
									<span class="home-navigation__link-description">{item.description}</span>
								</span>
								<span class="home-navigation__link-arrow" aria-hidden="true">{item.href.startsWith('https:') ? '↗' : '→'}</span>
							</a>
						{/each}
					</div>
				</section>
			{/each}
			{#if open === 'mobile'}
				<div class="home-navigation__mobile-links">
					<a href="/news">{t('nav.news')}</a>
					<a href="/developer-manifesto">{t('nav.manifesto')}</a>
					<a class="home-navigation__contact" href="/contacts" aria-current={page.url.pathname === '/contacts' ? 'page' : undefined}>{t('nav.contacts')}</a>
				</div>
			{/if}
		</div>
	</nav>
</header>

<style>
	.home-navigation {
		--nav-paper: #fff;
		--nav-soft: #f7f9f8;
		--nav-ink: #172d40;
		--nav-muted: #4b5f6c;
		--nav-muted: #4b5f6c;
		--nav-accent: #934844;
		--nav-rule: #e2e7e6;
		--nav-height: 4.75rem;
		position: sticky;
		z-index: 70;
		top: 0;
		width: 100%;
		border-bottom: 1px solid var(--nav-rule);
		background: rgb(255 255 255 / 97%);
		color: var(--nav-ink);
		font-family: var(--font-sans);
		-webkit-backdrop-filter: blur(12px);
		backdrop-filter: blur(12px);
	}

	.home-navigation__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
		width: min(100%, 100rem);
		min-height: var(--nav-height);
		margin-inline: auto;
		padding-inline: clamp(1.25rem, 5.5vw, 6rem);
	}

	.home-navigation__brand {
		display: inline-flex;
		flex: 0 0 auto;
		align-items: center;
		gap: 0.72rem;
		color: var(--nav-ink);
		font-size: 0.92rem;
		font-weight: 700;
		letter-spacing: 0.115em;
		line-height: 1;
		text-decoration: none;
	}

	.home-navigation__brand img {
		display: block;
		width: 4.25rem;
		height: 2.75rem;
		object-fit: contain;
	}

	.home-navigation__desktop {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: clamp(1.1rem, 2.1vw, 2rem);
		margin-left: auto;
	}

	.home-navigation__desktop a,
	.home-navigation__explore {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--nav-ink);
		font: 550 0.9rem/1.2 var(--font-sans);
		text-decoration: none;
		text-underline-offset: 0.28em;
		cursor: pointer;
		transition: color 150ms ease, background-color 150ms ease;
	}

	.home-navigation__desktop a:hover,
	.home-navigation__explore:hover,
	.home-navigation__explore[aria-expanded='true'] {
		color: var(--nav-accent);
	}

	.home-navigation__desktop .home-navigation__contact {
		min-width: 7rem;
		padding-inline: 1.15rem;
		border: 1px solid var(--nav-accent);
		background: var(--nav-accent);
		color: #fff;
	}

	.home-navigation__desktop .home-navigation__contact:hover {
		background: #6e302f;
		color: #fff;
	}

	.home-navigation__chevron {
		width: 0.45rem;
		height: 0.45rem;
		margin-top: -0.2rem;
		border-right: 1.5px solid currentColor;
		border-bottom: 1.5px solid currentColor;
		transform: rotate(45deg);
		transition: transform 150ms ease;
	}

	.home-navigation__explore[aria-expanded='true'] .home-navigation__chevron {
		margin-top: 0.2rem;
		transform: rotate(225deg);
	}

	.home-navigation__toggle {
		display: none;
	}

	.home-navigation__panel {
		position: absolute;
		top: 100%;
		left: 0;
		width: 100%;
		max-height: calc(100vh - var(--nav-height));
		max-height: calc(100dvh - var(--nav-height));
		overflow-y: auto;
		overscroll-behavior: contain;
		border-top: 1px solid var(--nav-rule);
		background: var(--nav-paper);
		box-shadow: 0 1.25rem 2.4rem rgb(23 45 64 / 12%);
		scroll-padding-block: 1rem;
		-webkit-overflow-scrolling: touch;
	}

	.home-navigation__panel[hidden] {
		display: none;
	}

	.home-navigation__panel-inner {
		display: grid;
		grid-template-columns: minmax(12rem, .8fr) minmax(17rem, 2fr);
		gap: clamp(1.5rem, 4vw, 4.5rem);
		width: min(100%, 100rem);
		margin-inline: auto;
		padding: clamp(2rem, 4vw, 3.75rem) clamp(1.25rem, 5.5vw, 6rem) clamp(2rem, 4vw, 3.25rem);
	}

	.home-navigation__intro {
		align-self: start;
		padding-right: clamp(0rem, 2vw, 2rem);
	}

	.home-navigation__intro h2 {
		max-width: 9ch;
		margin: 0;
		font-family: 'Cormorant Garamond', Georgia, serif;
		font-size: clamp(2.6rem, 4vw, 4rem);
		font-weight: 500;
		letter-spacing: -0.04em;
		line-height: 0.93;
	}

	.home-navigation__summary {
		display: inline-block;
		padding-block: 0.65rem;
		color: var(--nav-accent);
		font-size: 0.95rem;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.home-navigation__group h3 {
		margin: 0 0 0.8rem;
		padding-bottom: 0.8rem;
		border-bottom: 1px solid var(--nav-rule);
		color: var(--nav-ink);
		font-size: 0.8rem;
		font-weight: 650;
		letter-spacing: 0.025em;
	}

	.home-navigation__links {
		display: grid;
	}

	.home-navigation__directory-link {
		display: grid;
		grid-template-columns: 4.8rem minmax(0, 1fr) auto;
		gap: 0.85rem;
		align-items: center;
		min-height: 5rem;
		padding: 0.65rem 0.2rem;
		border-bottom: 1px solid var(--nav-rule);
		color: var(--nav-ink);
		text-decoration: none;
	}

	.home-navigation__directory-link:hover {
		color: var(--nav-accent);
	}

	.home-navigation__icon {
		display: grid;
		width: 4.8rem;
		height: 4.8rem;
		place-items: center;
		background: transparent;
	}

	.home-navigation__icon img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.home-navigation__link-copy {
		display: grid;
		gap: 0.24rem;
		min-width: 0;
	}

	.home-navigation__link-title {
		font-size: 0.88rem;
		font-weight: 600;
		line-height: 1.3;
	}

	.home-navigation__link-description {
		color: var(--nav-muted);
		font-size: 0.76rem;
		line-height: 1.4;
	}

	.home-navigation__link-arrow {
		align-self: start;
		margin-top: 0.1rem;
		color: var(--nav-accent);
		font-size: 1rem;
	}

	.home-navigation__mobile-links {
		display: none;
	}

	.home-navigation :focus-visible {
		outline: 2px solid var(--nav-accent);
		outline-offset: 4px;
	}

	.home-navigation__panel :focus-visible {
		outline-offset: 2px;
	}

	.home-navigation__panel a {
		scroll-margin-block: 0.8rem;
	}

	@media (max-width: 819px) {
		.home-navigation {
			--nav-height: 4.5rem;
		}

		.home-navigation__bar {
			gap: 1rem;
			padding-inline: 1.1rem;
		}

		.home-navigation__brand {
			gap: 0.55rem;
			font-size: 0.8rem;
			letter-spacing: 0.09em;
		}

		.home-navigation__brand img {
			width: 3.8rem;
			height: 2.45rem;
		}

		.home-navigation__desktop {
			display: none;
		}

		.home-navigation__toggle {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: 0.75rem;
			min-width: 5.5rem;
			min-height: 2.75rem;
			padding: 0 0.8rem;
			border: 1px solid var(--nav-rule);
			background: var(--nav-paper);
			color: var(--nav-ink);
			font: 600 0.83rem/1 var(--font-sans);
			cursor: pointer;
		}

		.home-navigation__toggle[aria-expanded='true'] {
			border-color: var(--nav-accent);
			color: var(--nav-accent);
		}

		.home-navigation__toggle-mark,
		.home-navigation__toggle-mark::before {
			display: block;
			width: 0.9rem;
			height: 1px;
			background: currentColor;
			transition: transform 150ms ease;
		}

		.home-navigation__toggle-mark {
			position: relative;
		}

		.home-navigation__toggle-mark::before {
			position: absolute;
			top: -0.3rem;
			left: 0;
			content: '';
		}

		.home-navigation__toggle[aria-expanded='true'] .home-navigation__toggle-mark {
			transform: rotate(45deg);
		}

		.home-navigation__toggle[aria-expanded='true'] .home-navigation__toggle-mark::before {
			top: 0;
			transform: rotate(90deg);
		}

		.home-navigation__panel {
			max-height: calc(100vh - var(--nav-height));
			max-height: calc(100dvh - var(--nav-height));
		}

		.home-navigation__panel-inner {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.8rem;
			padding: 1.7rem 1.1rem 1.5rem;
		}

		.home-navigation__intro {
			max-width: 32rem;
			padding: 0 0 1.25rem;
			border-bottom: 1px solid var(--nav-rule);
		}

		.home-navigation__intro h2 {
			max-width: 14ch;
			font-size: clamp(2.25rem, 9vw, 3.3rem);
		}

		.home-navigation__group h3 {
			margin-bottom: 0.45rem;
			padding-bottom: 0.55rem;
		}

		.home-navigation__directory-link {
			min-height: 4.5rem;
			grid-template-columns: 3.8rem minmax(0, 1fr) auto;
			gap: 0.7rem;
			padding-block: 0.55rem;
		}

		.home-navigation__icon {
			width: 3.8rem;
			height: 3.8rem;
		}

		.home-navigation__icon img {
			width: 100%;
			height: 100%;
		}

		.home-navigation__link-title {
			font-size: 0.87rem;
		}

		.home-navigation__link-description {
			font-size: 0.75rem;
		}

		.home-navigation__mobile-links {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.5rem;
			padding-top: 1.15rem;
			border-top: 1px solid var(--nav-rule);
		}

		.home-navigation__mobile-links a {
			display: flex;
			min-height: 3.1rem;
			align-items: center;
			padding: 0.7rem 0.85rem;
			border: 1px solid var(--nav-rule);
			color: var(--nav-ink);
			font-size: 0.85rem;
			font-weight: 550;
			text-decoration: none;
		}

		.home-navigation__mobile-links a:last-child {
			border-color: var(--nav-accent);
			background: var(--nav-accent);
			color: #fff;
		}

		.home-navigation__mobile-links a:hover {
			border-color: var(--nav-accent);
			color: var(--nav-accent);
		}

		.home-navigation__mobile-links a:last-child:hover {
			background: #6e302f;
			color: #fff;
		}
	}

	@media (max-width: 420px) {
		.home-navigation__panel-inner {
			padding-inline: 1rem;
		}

		.home-navigation__link-description {
			max-width: 24ch;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.home-navigation *,
		.home-navigation *::before,
		.home-navigation *::after {
			transition-duration: 0.01ms !important;
			scroll-behavior: auto !important;
		}
	}

	.home-navigation a[aria-current="page"] { text-decoration: underline; text-underline-offset: .3em; }

	@media (min-width: 820px) {
		.home-navigation__links {grid-template-columns:repeat(2,minmax(0,1fr));column-gap:2rem;}
	}
	.home-navigation__desktop .home-navigation__contact {
		min-width: 7rem;
		padding-inline: 1.15rem;
	}
	.home-navigation__desktop .home-navigation__contact,
	.home-navigation__mobile-links .home-navigation__contact {
		border: 1px solid var(--nav-accent);
		background: var(--nav-accent);
		color: #fff;
	}
	.home-navigation__desktop .home-navigation__contact:hover,
	.home-navigation__mobile-links .home-navigation__contact:hover {
		background: #6e302f;
		color: #fff;
	}
</style>
