<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Seo from '$lib/components/Seo.svelte';
	import brandData from '$lib/assets/toolBrands.json';

	type Brand = { src?: string; mark?: string; notice?: string; source?: string; policy?: string };
	type Tool = { name: string; url: string; brand?: Brand };
	const brands: Record<string, Brand> = brandData;
	const toolGroups: { key: 'platform' | 'workplace' | 'infrastructure'; tools: Tool[] }[] = [
		{
			key: 'platform',
			tools: [
				{ name: 'Debian', url: 'https://www.debian.org' },
				{ name: 'Arch Linux', url: 'https://archlinux.org' },
				{ name: 'KDE Plasma', url: 'https://kde.org/plasma-desktop/' }
			]
		},
		{
			key: 'workplace',
			tools: [
				{ name: 'LibreOffice', url: 'https://www.libreoffice.org/' },
				{ name: 'Firefox', url: 'https://www.firefox.com' },
				{ name: 'Thunderbird', url: 'https://www.thunderbird.net' }
			]
		},
		{
			key: 'infrastructure',
			tools: [
				{ name: 'Nextcloud', url: 'https://nextcloud.com' },
				{ name: 'Forgejo', url: 'https://forgejo.org' },
				{ name: 'WireGuard', url: 'https://www.wireguard.com' }
			]
		}
	];
	const categories = toolGroups.map(group => ({
		...group,
		tools: group.tools.map(tool => ({ ...tool, brand: brands[tool.name] }))
	}));
	const tools = categories.flatMap(group => group.tools);
	const emailHref = 'mailto:info@webdeploy.it?subject=Open%20source%20consulting';
</script>

<Seo
	title={t('services.consulting.title')}
	description={t('services.consulting.metaDescription')}
	image="/images/og/consulting.jpg"
	jsonLd={{
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: t('services.consulting.title'),
		description: t('services.consulting.metaDescription'),
		serviceType: 'Open source consulting',
		url: 'https://webdeploy.it/services/consulting',
		provider: { '@type': 'Organization', name: 'WEBDEPLOY S.R.L.', url: 'https://webdeploy.it' }
	}}
/>

<div class="services-page service-editorial service-detail service-detail--consulting">
	<section class="consulting-hero" aria-labelledby="consulting-title">
		<div class="consulting-hero__layout">
			<div class="consulting-hero__copy">
				<a href="/services" class="back-link">
					<span aria-hidden="true">←</span>
					{t('services.allServices')}
				</a>
				<h1 id="consulting-title">{t('services.consulting.headline')}</h1>
				<p class="consulting-hero__lead">{t('services.consulting.lead')}</p>
				<a class="consulting-action" href={emailHref}>{t('services.consulting.cta')}</a>
			</div>

			<div class="consulting-tools" aria-labelledby="consulting-tools-title">
				<header class="consulting-tools__intro">
					<h2 id="consulting-tools-title">{t('services.consulting.toolsTitle')}</h2>
					<p>{t('services.consulting.toolsIntro')}</p>
				</header>
				<div class="consulting-tools__groups">
					{#each categories as group (group.key)}
						<section class="consulting-tools__group" aria-labelledby={'consulting-tools-' + group.key}>
							<h3 id={'consulting-tools-' + group.key}>
								{t(`services.consulting.${group.key}`)}
							</h3>
							<ul class="consulting-tools__list">
								{#each group.tools as tool (tool.name)}
									<li>
										<a href={tool.url} target="_blank" rel="noopener noreferrer">
											{#if tool.brand?.src}
												<span class="consulting-tools__logo">
													<img
														src={tool.brand.src}
														alt=""
														width="48"
														height="48"
														loading="lazy"
														decoding="async"
													/>
												</span>
											{/if}
											<span class="consulting-tools__name">
												{tool.name}{#if tool.brand?.mark}<sup>{tool.brand.mark}</sup>{/if}
												</span>
										</a>
									</li>
								{/each}
							</ul>
						</section>
					{/each}
				</div>
				{#if tools.some(tool => tool.brand?.src)}
					<p class="consulting-tools__attribution">
						Project names and marks belong to their respective owners. These listings do not imply sponsorship or affiliation.
					</p>
					<details class="consulting-tools__credits">
						<summary>Logo credits and trademarks</summary>
						<ul>
							{#each tools as tool (tool.name)}
								{#if tool.brand?.source}
									<li>
										<a href={tool.brand.source} target="_blank" rel="noopener noreferrer">{tool.name} artwork</a>.
										{tool.brand.notice || ''}
										{#if tool.brand.policy?.startsWith('https://')}
											<a href={tool.brand.policy} target="_blank" rel="noopener noreferrer">{tool.name} trademark guidelines</a>
										{/if}
									</li>
								{/if}
							{/each}
						</ul>
					</details>
				{/if}
			</div>
		</div>
	</section>

	<section class="consulting-outcomes" aria-labelledby="consulting-outcomes-title">
		<div class="consulting-outcomes__inner">
			<h2 id="consulting-outcomes-title">{t('services.consulting.outcomesTitle')}</h2>
			<ul class="consulting-outcomes__list">
				{#each tObj<{ title: string; body: string }[]>('services.consulting.items') ?? [] as item (item.title)}
					<li><strong>{item.title}</strong> {item.body}</li>
				{/each}
			</ul>
		</div>
	</section>

	<section class="consulting-closing" aria-labelledby="consulting-closing-title">
		<div class="consulting-closing__inner">
			<h2 id="consulting-closing-title">{t('services.consulting.closing')}</h2>
			<a class="consulting-action" href={emailHref}>{t('services.consulting.cta')}</a>
		</div>
	</section>
</div>

<style>
	.consulting-hero {
		padding: clamp(3.5rem, 7vw, 6.75rem) clamp(1.25rem, 5vw, 4.5rem);
		border-top: 1px solid var(--editorial-rule);
		background: #fff;
		color: #172d40;
	}
	.consulting-hero__layout,
	.consulting-outcomes__inner,
	.consulting-closing__inner {
		width: min(100%, 84rem);
		margin-inline: auto;
	}
	.consulting-hero__layout {
		display: grid;
		grid-template-columns: minmax(15rem, 0.78fr) minmax(0, 1.22fr);
		align-items: start;
		gap: clamp(2.5rem, 6vw, 6rem);
	}
	.consulting-hero__copy {
		max-width: 35rem;
	}
	.consulting-hero__copy h1 {
		max-width: 11ch;
		margin: 0;
		color: #172d40;
		font: 500 clamp(3.8rem, 6.2vw, 6rem) / 0.91 'Cormorant Garamond', Georgia, serif;
		letter-spacing: -0.045em;
		text-wrap: balance;
	}
	.consulting-hero__lead {
		max-width: 35rem;
		margin: 1.5rem 0 0;
		color: #40545e;
		font: 400 clamp(1.05rem, 1.35vw, 1.18rem) / 1.65 var(--font-sans);
		text-wrap: pretty;
	}
	.consulting-action {
		display: inline-flex;
		min-height: 3rem;
		align-items: center;
		justify-content: center;
		margin-top: 1.6rem;
		padding: 0.8rem 1.15rem;
		border: 1px solid #172d40;
		background: #172d40;
		color: #fff;
		font: 600 0.9rem / 1.3 var(--font-sans);
		text-decoration: none;
		transition: background-color 160ms ease, border-color 160ms ease;
	}
	.consulting-action:hover {
		border-color: #934844;
		background: #934844;
		color: #fff;
	}
	.consulting-action:focus-visible,
	.consulting-tools a:focus-visible,
	.consulting-tools__credits a:focus-visible {
		outline: 2px solid #256b78;
		outline-offset: 3px;
	}
	.consulting-tools {
		min-width: 0;
		padding: clamp(1.25rem, 2.4vw, 2rem);
		background: #f4f6f5;
	}
	.consulting-tools__intro h2,
	.consulting-outcomes h2,
	.consulting-closing h2 {
		margin: 0;
		color: #172d40;
		font: 500 clamp(2.1rem, 3.1vw, 3rem) / 1 'Cormorant Garamond', Georgia, serif;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}
	.consulting-tools__intro p {
		max-width: 50ch;
		margin: 0.7rem 0 0;
		color: #40545e;
		font: 400 0.9rem / 1.55 var(--font-sans);
	}
	.consulting-tools__groups {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.25rem;
		margin-top: 1.75rem;
	}
	.consulting-tools__group {
		min-width: 0;
		padding-top: 0.8rem;
		border-top: 1px solid #cbd5d3;
	}
	.consulting-tools__group h3 {
		margin: 0 0 0.6rem;
		color: #172d40;
		font: 500 clamp(1.25rem, 1.7vw, 1.65rem) / 1.1 'Cormorant Garamond', Georgia, serif;
	}
	.consulting-tools__list {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		border-top: 1px solid #d4dcda;
		border-left: 1px solid #d4dcda;
		list-style: none;
	}
	.consulting-tools__list li {
		min-width: 0;
		border-right: 1px solid #d4dcda;
		border-bottom: 1px solid #d4dcda;
		background: #fff;
	}
	.consulting-tools__list a {
		display: flex;
		min-height: 6.5rem;
		height: 100%;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.65rem 0.2rem;
		color: #172d40;
		text-align: center;
		text-decoration: none;
	}
	.consulting-tools__list a:hover .consulting-tools__name {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.consulting-tools__logo {
		display: flex;
		width: 100%;
		height: 2.45rem;
		align-items: center;
		justify-content: center;
	}
	.consulting-tools__logo img {
		display: block;
		width: auto;
		height: auto;
		max-width: 78%;
		max-height: 100%;
		object-fit: contain;
	}
	.consulting-tools__name {
		max-width: 100%;
		color: #172d40;
		font: 400 clamp(0.58rem, 0.75vw, 0.72rem) / 1.3 var(--font-mono);
		overflow-wrap: anywhere;
	}
	.consulting-tools__name sup {
		margin-left: 0.08rem;
		font: 450 0.55em / 0 var(--font-sans);
	}
	.consulting-tools__attribution,
	.consulting-tools__credits {
		color: #40555d;
		font: 400 0.72rem / 1.5 var(--font-sans);
	}
	.consulting-tools__attribution {
		margin: 0.9rem 0 0;
	}
	.consulting-tools__credits {
		margin-top: 0.2rem;
	}
	.consulting-tools__credits summary {
		width: fit-content;
		padding: 0.4rem 0;
		cursor: pointer;
	}
	.consulting-tools__credits ul {
		max-width: 78ch;
		margin: 0;
		padding: 0.4rem 0 0;
		list-style: none;
	}
	.consulting-tools__credits li + li {
		margin-top: 0.6rem;
	}
	.consulting-tools__credits a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.consulting-outcomes {
		padding: clamp(3rem, 6vw, 5.5rem) clamp(1.25rem, 5vw, 4.5rem);
		border-top: 1px solid #e2e7e6;
		background: #f7f9f8;
	}
	.consulting-outcomes__list {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 2.5rem;
		max-width: 72rem;
		margin: 1.7rem 0 0;
		padding: 0;
		list-style: none;
	}
	.consulting-outcomes__list li {
		position: relative;
		padding: 1rem 0 1rem 1.35rem;
		border-top: 1px solid #d9e0de;
		color: #40545e;
		font: 400 1rem / 1.6 var(--font-sans);
	}
	.consulting-outcomes__list strong {
		display: block;
		color: #172d40;
	}
	.consulting-outcomes__list li::before {
		position: absolute;
		top: 1.65rem;
		left: 0.1rem;
		width: 0.38rem;
		height: 0.38rem;
		background: #934844;
		content: '';
	}
	.consulting-closing {
		padding: clamp(3.25rem, 6vw, 5.5rem) clamp(1.25rem, 5vw, 4.5rem);
		border-top: 1px solid #e2e7e6;
		background: #fff;
	}
	.consulting-closing__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
	}
	.consulting-closing h2 {
		max-width: 21ch;
	}
	.consulting-closing .consulting-action {
		flex: 0 0 auto;
		margin: 0;
	}
	@media (max-width: 64rem) {
		.consulting-hero__layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.consulting-hero__copy {
			max-width: 45rem;
		}
		.consulting-hero__copy h1 {
			max-width: 13ch;
		}
		.consulting-tools__groups {
			gap: 1rem;
		}
	}
	@media (max-width: 42rem) {
		.consulting-hero__copy h1 {
			font-size: clamp(3.35rem, 14vw, 5rem);
		}
		.consulting-tools__groups {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.25rem;
		}
		.consulting-tools__list a {
			min-height: 6rem;
		}
		.consulting-tools__name {
			font-size: 0.7rem;
		}
		.consulting-outcomes__list {
			grid-template-columns: minmax(0, 1fr);
		}
		.consulting-closing__inner {
			align-items: flex-start;
			flex-direction: column;
			gap: 0.25rem;
		}
		.consulting-closing .consulting-action {
			margin-top: 1.35rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.consulting-action {
			transition: none;
		}
	}
</style>
