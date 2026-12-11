<script lang="ts">
	import { t } from '$lib/i18n';
	import brandData from '$lib/assets/toolBrands.json';
	type Brand = { src?: string; mark?: string; notice?: string; source?: string; policy?: string };
	const brands: Record<string, Brand> = brandData;
	import Seo from '$lib/components/Seo.svelte';
	import HomeClosing from '$lib/components/HomeClosing.svelte';
	import WorkshopPainting from '$lib/components/WorkshopPainting.svelte';
	import HomeServiceSpread from '$lib/components/HomeServiceSpread.svelte';
	type Tool = { name: string; url: string };
	const toolGroups: { key: string; tools: Tool[] }[] = [
		{
			key: 'communication',
			tools: [
				{ name: 'FluffyChat', url: 'https://fluffychat.im' },
				{ name: 'Jitsi Meet', url: 'https://jitsi.org/jitsi-meet/' },
				{ name: 'listmonk', url: 'https://listmonk.app' },
				{ name: 'Mastodon', url: 'https://joinmastodon.org/' },
				{ name: 'Matrix', url: 'https://matrix.org' },
				{ name: 'Postiz', url: 'https://postiz.com/' },
				{ name: 'Stalwart', url: 'https://stalw.art' },
				{ name: 'Thunderbird', url: 'https://www.thunderbird.net' }
			]
		},
		{
			key: 'workstation',
			tools: [
				{ name: 'Arch Linux', url: 'https://archlinux.org' },
				{ name: 'Firefox', url: 'https://www.firefox.com' },
				{ name: 'FuriLabs', url: 'https://furilabs.com' },
				{ name: 'KDE Plasma', url: 'https://kde.org/plasma-desktop/' },
				{ name: 'LibreOffice', url: 'https://www.libreoffice.org/' },
				{ name: 'Wayland', url: 'https://wayland.freedesktop.org' }
			]
		},
		{
			key: 'collaboration',
			tools: [
				{ name: 'AFFiNE', url: 'https://affine.pro' },
				{ name: 'Collabora Online', url: 'https://www.collaboraonline.com' },
				{ name: 'linkding', url: 'https://linkding.link' },
				{ name: 'Nextcloud', url: 'https://nextcloud.com' },
				{ name: 'Penpot', url: 'https://penpot.app' },
				{ name: 'Planka', url: 'https://planka.app' }
			]
		},
		{
			key: 'delivery',
			tools: [
				{ name: 'Forgejo', url: 'https://forgejo.org' },
				{ name: 'n8n', url: 'https://n8n.io' },
				{ name: 'Woodpecker CI', url: 'https://woodpecker-ci.org' }
			]
		},
		{
			key: 'servers',
			tools: [
				{ name: 'Alpine Linux', url: 'https://alpinelinux.org' },
				{ name: 'Ansible', url: 'https://github.com/ansible/ansible' },
				{ name: 'Debian', url: 'https://www.debian.org' },
				{ name: 'Docker', url: 'https://github.com/moby/moby' },
				{ name: 'Linux', url: 'https://kernel.org' },
				{ name: 'OpenTofu', url: 'https://opentofu.org' }
			]
		},
		{
			key: 'network',
			tools: [
				{ name: 'Caddy', url: 'https://caddyserver.com' },
				{ name: 'Let’s Encrypt', url: 'https://letsencrypt.org' },
				{ name: 'NGINX', url: 'https://nginx.org' },
				{ name: 'WireGuard', url: 'https://www.wireguard.com' }
			]
		},
		{
			key: 'identity',
			tools: [
				{ name: 'Fail2Ban', url: 'https://github.com/fail2ban/fail2ban' },
				{ name: 'Ory', url: 'https://www.ory.sh' },
				{ name: 'Rauthy', url: 'https://sebadob.github.io/rauthy/' },
				{ name: 'SuperTokens', url: 'https://supertokens.com' },
				{ name: 'Suricata', url: 'https://suricata.io' },
				{ name: 'Trivy', url: 'https://trivy.dev' }
			]
		},
		{
			key: 'monitoring',
			tools: [
				{ name: 'Grafana', url: 'https://grafana.com/oss/grafana/' },
				{ name: 'Loki', url: 'https://grafana.com/oss/loki/' },
				{ name: 'ntfy', url: 'https://ntfy.sh' },
				{ name: 'Prometheus', url: 'https://prometheus.io' },
				{ name: 'Sentry', url: 'https://github.com/getsentry/sentry' }
			]
		},
		{
			key: 'databases',
			tools: [
				{ name: 'MariaDB', url: 'https://mariadb.org' },
				{ name: 'PostgreSQL', url: 'https://www.postgresql.org' },
				{ name: 'Valkey', url: 'https://valkey.io' }
			]
		},
		{
			key: 'backup',
			tools: [
				{ name: 'BorgBackup', url: 'https://www.borgbackup.org' },
				{ name: 'BorgWarehouse', url: 'https://borgwarehouse.com' }
			]
		},
		{
			key: 'reporting',
			tools: [
				{ name: 'Actual Budget', url: 'https://actualbudget.org' },
				{ name: 'Matomo', url: 'https://matomo.org' }
			]
		}
	];
	const categories = toolGroups.map(group => ({
		key: group.key,
		tools: group.tools.map(tool => ({ ...tool, brand: brands[tool.name] }))
			.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
	}));
	const tools = categories.flatMap(group => group.tools)
		.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
	let category = $state('all');
	let visibleGroups = $derived(category === 'all' ? categories : categories.filter(group => group.key === category));
</script>

<Seo title={t('home.metaTitle')} description={t('home.metaDescription')} />

<div class="home-page">
	<section class="opening" aria-labelledby="opening-title">
		<div class="opening__canvas">
			<h1 id="opening-title">Developing <em>greatness</em></h1>
			<WorkshopPainting />
			<div class="opening__copy">
				<p class="opening__signature">{t('home.heroSubtitle')}</p>
				<p class="opening__intro">Open source software and infrastructure for teams that want clear, dependable systems.</p>
				<div class="opening__actions">
					<a href="/services">{t('home.servicesBtn')} <span aria-hidden="true">→</span></a>
					<a href="/developer-manifesto">{t('home.manifestoBtn')}</a>
				</div>
			</div>
		</div>
	</section>

	<HomeServiceSpread />

	<section id="tools" class="open-source" aria-labelledby="open-source-title">
		<div class="directory">
			<div class="directory__rail">
				<h2 id="open-source-title">Open source <em>in daily use.</em></h2>
				<label class="directory__chooser">
					<span>{t('home.categoryLabel')}</span>
					<select bind:value={category}>
						<option value="all">{t('home.allTools')} ({tools.length})</option>
						{#each categories as group (group.key)}
							<option value={group.key}>{t(`home.toolGroups.${group.key}`)} ({group.tools.length})</option>
						{/each}
					</select>
				</label>
			</div>
			<div class="directory__groups">
			{#each visibleGroups as group (group.key)}
				<section class="directory__group" aria-labelledby={'tools-' + group.key}>
					<h3 id={'tools-' + group.key}>{t(`home.toolGroups.${group.key}`)}</h3>
					<ul class="directory__index">
				{#each group.tools as tool (tool.url)}
					<li>
						<a href={tool.url} target="_blank" rel="noopener noreferrer">
							{#if tool.brand?.src}
								<span class="directory__logo">
									<img src={tool.brand.src} alt="" loading="lazy" decoding="async" width="36" height="36" />
								</span>
							{/if}
							<span class="directory__name">{tool.name}{#if tool.brand?.mark}<sup>{tool.brand.mark}</sup>{/if}</span>
						</a>
					</li>
				{/each}
					</ul>
				</section>
			{/each}
			</div>
			{#if tools.some(tool => tool.brand?.src)}
			<p class="directory__attribution">Firefox, Thunderbird and their logos are trademarks of Mozilla.org. The Matrix logo belongs to The Matrix.org Foundation. Project listings do not imply sponsorship or affiliation.</p>
			<details class="directory__credits">
				<summary>Logo credits and trademarks</summary>
				<ul>
					{#each tools as tool (tool.name)}
						{#if tool.brand?.source}
							<li><a href={tool.brand.source} target="_blank" rel="noopener noreferrer">{tool.name} artwork</a>. {tool.brand.notice || ''}
								{#if tool.brand.policy?.startsWith('https://')}<a href={tool.brand.policy} target="_blank" rel="noopener noreferrer">{tool.name} guidelines</a>{/if}
							</li>
						{/if}
					{/each}
				</ul>
			</details>
			{/if}
		</div>
	</section>

	<HomeClosing />
</div>

<style>
	.opening {
		background: #fff;
		color: #172d40;
		isolation: isolate;
		overflow: hidden;
	}
	.opening__canvas {
		width: min(100%, 100rem);
		margin-inline: auto;
		position: relative;
		padding: clamp(1.5rem, 5vh, 3.5rem) clamp(1.3rem, 5.5vw, 6rem) 3rem;
		display: grid;
		grid-template: 'heading heading' auto 'copy photo' auto / minmax(15rem, 1fr) minmax(0, 2fr);
		gap: clamp(1rem, 2.5vw, 2.5rem);
		align-items: center;
	}
	.opening h1 {
		grid-area: heading;
		position: relative;
		z-index: 1;
		/* Bring the feathered photo edge up to the headline’s baseline. */
		margin: 0 0 calc(-.3em - 14px);
		font: 500 clamp(5rem, 10.9vw, 10.9rem)/.93 'Cormorant Garamond', Georgia, serif;
		letter-spacing: -.055em;
		color: #172d40;
	}
	.opening h1 em {font-weight: 500;}
	.opening__copy {
		grid-area: copy;
		position: relative;
		margin: 0;
		padding-block: 2rem;
		width: min(100%, 24rem);
	}
	.opening__signature {
		font: 400 clamp(1.45rem, 2vw, 2rem)/1 'VT323', monospace;
		color: #934844;
	}
	.opening__intro {
		margin-block: 1rem 1.75rem;
		color: #2f4657;
		font: 400 clamp(.9375rem, 1.2vw, 1.0625rem)/1.55 var(--font-sans);
		letter-spacing: -.02em;
		text-wrap: pretty;
	}
	.opening__actions {display:flex; flex-wrap:wrap; align-items:center; gap:.45rem 1.2rem;}
	.opening__actions a {
		display:inline-flex; gap:.65rem; align-items:center; justify-content:center;
		min-height:2.85rem;
		color:#172d40;
		font:500 .88rem/1.3 var(--font-sans);
		text-decoration:underline; text-underline-offset:.3em;
	}
	.opening__actions a:first-child {padding:.8rem 1.15rem; background:#172d40; color:white; text-decoration:none;}
	.opening__actions a:first-child:hover {background:#294559;}
	.opening__actions a:last-child:hover {color:#934844;}
	.opening__actions a:focus-visible {outline:2px solid #256b78;outline-offset:3px;}
	@media(max-width: 50rem) {
		.opening__canvas {grid-template: 'heading' auto 'photo' auto 'copy' auto / minmax(0, 1fr); gap:1.1rem; padding:clamp(1.4rem, 5vw, 3rem) clamp(1rem, 5vw, 2rem) 2.5rem;}
		.opening h1 {margin-block-end:0; font-size:clamp(3.9rem, 14vw, 6rem); line-height:.85; max-width:12ch;}
		.opening__copy {width:min(100%, 31rem); margin:0; padding:0;}
		.opening__intro {margin:.6rem 0 .8rem;}
	}

	.home-page {font-family: var(--font-sans);}
	.open-source {
		background: #f4f6f5;
		color: #172d40;
		scroll-margin-top: 4.75rem;
	}
	.directory {
		width:min(100%,100rem);margin-inline:auto;
		padding:clamp(3rem,5.8vw,6rem) clamp(1.25rem,4.8vw,5rem);
	}
	.directory__rail {display:flex;align-items:flex-end;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;margin-bottom:clamp(2rem,4vw,4rem);}
	.directory h2 {font:400 clamp(3.15rem,5vw,5.15rem)/.98 'Cormorant Garamond',Georgia,serif;margin:0;text-wrap:balance;}
	.directory h2 em {white-space:nowrap;}
	.directory__chooser {display:grid;gap:.45rem;min-width:0;max-width:100%;font:500 .92rem/1.35 var(--font-sans);}
	.directory__chooser select {width:100%;max-width:100%;min-height:2.8rem;padding:.55rem .8rem;background:#fff;border:1px solid #84999c;color:#172d40;font:inherit;}
	.directory__chooser select:focus-visible {outline:2px solid #256b78;outline-offset:2px;}
	.directory__groups {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(2rem,4vw,3.75rem) clamp(1.5rem,3.5vw,3.5rem);align-items:start;}
	.directory__group h3 {font:400 clamp(1.85rem,2.55vw,2.6rem)/1.1 'Cormorant Garamond',Georgia,serif;margin:0 0 .85rem;}
	.directory__index {
		list-style:none;margin:0;padding:0;
		display:grid;grid-template-columns:repeat(auto-fill,minmax(6.7rem,1fr)); gap:0;
		border-top:1px solid #d4dcda;border-left:1px solid #d4dcda;
	}
	.directory__index li {min-width:0;background:#fff;border-right:1px solid #d4dcda;border-bottom:1px solid #d4dcda;}
	.directory__index a {
		display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
		min-height:8rem;height:100%;padding:1.35rem .4rem .85rem;gap:1.1rem;
		color:#172d40;text-decoration:none;
	}
	.directory__logo {display:flex;align-items:center;justify-content:center;width:100%;height:2.55rem;}
	.directory__logo img {display:block;width:auto;height:auto;max-width:min(82%,5.8rem);max-height:100%;object-fit:contain;}
	.directory__name {font:400 .875rem/1.4 var(--font-mono);max-width:100%;overflow-wrap:break-word;}
	.directory__name sup {font:450 .48em/0 var(--font-sans);margin-left:.08em;}
	.directory__index a:hover .directory__name {text-decoration:underline;text-underline-offset:.2em;}
	.directory__index a:focus-visible {outline:2px solid #256b78;outline-offset:-3px;}
	.directory__attribution,.directory__credits {grid-column:2; font:.78rem/1.55 var(--font-sans);color:#40555d;}
	.directory__attribution {margin:1.1rem 0 0;max-width:90ch;}
	.directory__credits {margin-top:.2rem;}
	.directory__credits summary {width:fit-content;cursor:pointer;padding:.45rem 0;}
	.directory__credits ul {padding:.4rem 0;margin:0;list-style:none;max-width:78ch;}
	.directory__credits li + li {margin-top:.65rem;}
	.directory__credits a {color:inherit;text-decoration:underline;text-underline-offset:.2em;}
	@media(max-width:60rem){
		.directory__groups {grid-template-columns:minmax(0,1fr);}
		.directory__rail {align-items:flex-start;}
	}
	@media(max-width:40rem){
		.directory__rail {display:grid;}
		.directory__chooser {width:100%;}
		.directory__index {grid-template-columns:repeat(3,minmax(0,1fr));}
		.directory__index a {min-height:6.85rem;gap:.85rem;padding:1rem .25rem .7rem;}
		.directory__logo {height:2rem;}
		.directory__logo img {max-width:72%;}
		.directory__name {font-size:.8125rem;}
	}
	@media(max-width:22rem){.directory__index {grid-template-columns:repeat(2,minmax(0,1fr));}}
</style>
