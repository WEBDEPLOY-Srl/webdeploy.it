<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Hero from '$lib/components/Hero.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { pixelWindowBreak } from '$lib/actions/pixelWindowBreak';
	import {
		siActualbudget,
		siAffine,
		siAlpinelinux,
		siAnsible,
		siArchlinux,
		siBorgbackup,
		siCaddy,
		siCollaboraonline,
		siDebian,
		siDocker,
		siFirefox,
		siForgejo,
		siGrafana,
		siJitsi,
		siKdeplasma,
		siLetsencrypt,
		siLinux,
		siListmonk,
		siMariadb,
		siMatomo,
		siMatrix,
		siN8n,
		siNextcloud,
		siNginx,
		siNtfy,
		siOpentofu,
		siOry,
		siPenpot,
		siPostgresql,
		siPrometheus,
		siSentry,
		siTemporal,
		siThunderbird,
		siTrivy,
		siWayland,
		siWireguard
	} from 'simple-icons';
	import { borgwarehouseLogo } from '$lib/assets/borgwarehouseLogo';
	import { furilabsLogo } from '$lib/assets/furilabsLogo';
	import { linkdingLogo } from '$lib/assets/linkdingLogo';

	// Side each illustration hangs on; only the Linux art shatters its pixel window.
	const services = [
		{
			key: 'linux',
			href: '/services#linux',
			image: 'tux-neon-sunset-hideout',
			width: 1672,
			height: 941,
			side: 'right',
			shatter: true
		},
		{
			key: 'privacy',
			href: '/contacts',
			image: 'borg-cube-over-a-pixel-sunset',
			width: 1672,
			height: 941,
			side: 'left',
			shatter: false
		},
		{
			key: 'inwd',
			href: '/services#inwd',
			image: 'inwd-sunset',
			width: 1448,
			height: 1086,
			side: 'right',
			shatter: false
		}
	];

	// Open source tools we run, from the company and infra repositories, each linked to its
	// project site or repository. Tools without a Simple Icons logo fall back to a pixel initial.
	type Tool = {
		name: string;
		url: string;
		icon?: { path: string; viewBox?: string; transform?: string };
	};
	const toolGroups: { key: string; tools: Tool[] }[] = [
		{
			key: 'company',
			tools: [
				{ name: 'Forgejo', url: 'https://forgejo.org', icon: siForgejo },
				{ name: 'Planka', url: 'https://planka.app' },
				{ name: 'AFFiNE', url: 'https://affine.pro', icon: siAffine },
				{ name: 'Nextcloud', url: 'https://nextcloud.com', icon: siNextcloud },
				{ name: 'Collabora Online', url: 'https://www.collaboraonline.com', icon: siCollaboraonline },
				{ name: 'Penpot', url: 'https://penpot.app', icon: siPenpot },
				{ name: 'Matrix', url: 'https://matrix.org', icon: siMatrix },
				{ name: 'FluffyChat', url: 'https://fluffychat.im' },
				{ name: 'Jitsi Meet', url: 'https://jitsi.org/jitsi-meet/', icon: siJitsi },
				{ name: 'Stalwart', url: 'https://stalw.art' },
				{ name: 'listmonk', url: 'https://listmonk.app', icon: siListmonk },
				{ name: 'n8n', url: 'https://n8n.io', icon: siN8n },
				{ name: 'Matomo', url: 'https://matomo.org', icon: siMatomo },
				{ name: 'Actual Budget', url: 'https://actualbudget.org', icon: siActualbudget },
				{ name: 'linkding', url: 'https://linkding.link', icon: linkdingLogo },
				{ name: 'Thunderbird', url: 'https://www.thunderbird.net', icon: siThunderbird },
				{ name: 'Firefox', url: 'https://www.firefox.com', icon: siFirefox },
				{ name: 'Arch Linux', url: 'https://archlinux.org', icon: siArchlinux },
				{ name: 'KDE Plasma', url: 'https://kde.org/plasma-desktop/', icon: siKdeplasma },
				{ name: 'Wayland', url: 'https://wayland.freedesktop.org', icon: siWayland },
				{ name: 'FuriLabs', url: 'https://furilabs.com', icon: furilabsLogo }
			]
		},
		{
			key: 'infrastructure',
			tools: [
				{ name: 'Linux', url: 'https://kernel.org', icon: siLinux },
				{ name: 'Debian', url: 'https://www.debian.org', icon: siDebian },
				{ name: 'Alpine Linux', url: 'https://alpinelinux.org', icon: siAlpinelinux },
				{ name: 'Ansible', url: 'https://github.com/ansible/ansible', icon: siAnsible },
				{ name: 'OpenTofu', url: 'https://opentofu.org', icon: siOpentofu },
				{ name: 'Docker', url: 'https://github.com/moby/moby', icon: siDocker },
				{ name: 'Caddy', url: 'https://caddyserver.com', icon: siCaddy },
				{ name: 'Let’s Encrypt', url: 'https://letsencrypt.org', icon: siLetsencrypt },
				{ name: 'NGINX', url: 'https://nginx.org', icon: siNginx },
				{ name: 'WireGuard', url: 'https://www.wireguard.com', icon: siWireguard },
				{ name: 'PostgreSQL', url: 'https://www.postgresql.org', icon: siPostgresql },
				{ name: 'MariaDB', url: 'https://mariadb.org', icon: siMariadb },
				{ name: 'Valkey', url: 'https://valkey.io' },
				{ name: 'Ory', url: 'https://www.ory.sh', icon: siOry },
				{ name: 'SuperTokens', url: 'https://supertokens.com' },
				{ name: 'Temporal', url: 'https://temporal.io', icon: siTemporal }
			]
		},
		{
			key: 'operations',
			tools: [
				{ name: 'Grafana', url: 'https://grafana.com/oss/grafana/', icon: siGrafana },
				{ name: 'Prometheus', url: 'https://prometheus.io', icon: siPrometheus },
				{ name: 'Sentry', url: 'https://github.com/getsentry/sentry', icon: siSentry },
				{ name: 'Loki', url: 'https://grafana.com/oss/loki/' },
				{ name: 'ntfy', url: 'https://ntfy.sh', icon: siNtfy },
				{ name: 'BorgBackup', url: 'https://www.borgbackup.org', icon: siBorgbackup },
				{ name: 'BorgWarehouse', url: 'https://borgwarehouse.com', icon: borgwarehouseLogo },
				{ name: 'Woodpecker CI', url: 'https://woodpecker-ci.org' },
				{ name: 'Trivy', url: 'https://trivy.dev', icon: siTrivy },
				{ name: 'Suricata', url: 'https://suricata.io' },
				{ name: 'Fail2Ban', url: 'https://github.com/fail2ban/fail2ban' }
			]
		}
	];
</script>

<Seo title={t('home.heroText')} description={t('home.heroTagline')} image="/webdeploy-logo.svg" />

<svelte:head>
	<link rel="preload" as="image" href="/images/neon-cafe-workshop.webp" fetchpriority="high" />
</svelte:head>

<div class="home-page">
	<div class="home-hero">
		<Hero
			name={t('home.heroName')}
			text={t('home.heroText')}
			tagline={t('home.heroTagline')}
			subtitle={t('home.heroSubtitle')}
			readable={true}
			actions={[
				{ text: t('home.servicesBtn'), href: '/services', primary: true },
				{ text: t('home.manifestoBtn'), href: '/developer-manifesto', primary: false }
			]}
		/>
	</div>

	<section class="home-section home-services" aria-labelledby="home-services-title">
		<div class="home-container">
			<div class="home-section__intro">
				<p class="home-eyebrow">{t('home.servicesEyebrow')}</p>
				<h2 id="home-services-title">{t('home.servicesTitle')}</h2>
				<p>{t('home.servicesDescription')}</p>
			</div>
		</div>
	</section>

	{#each services as service (service.key)}
		<section
			id="home-service-{service.key}"
			class="home-service home-service--art-{service.side}"
			aria-labelledby="home-service-{service.key}-title"
		>
			<div class="home-container home-service__layout">
				<div class="home-service__copy">
					<h3 id="home-service-{service.key}-title">{t(`home.serviceSections.${service.key}.title`)}</h3>
					<p class="home-service__subtitle">{t(`home.serviceSections.${service.key}.subtitle`)}</p>
					<p class="home-service__lead">{t(`home.serviceSections.${service.key}.lead`)}</p>
					<ul class="home-service__points">
						{#each tObj<string[]>(`home.serviceSections.${service.key}.points`) ?? [] as point}
							<li>{point}</li>
						{/each}
					</ul>
					<a href={service.href} class="home-service__link">
						{t(`home.serviceSections.${service.key}.linkLabel`)} <span aria-hidden="true">→</span>
					</a>
				</div>
				<figure class="home-service__gallery" class:is-visible={!service.shatter}>
					<div class="home-service__frame">
						<img
							src="/images/{service.image}.webp"
							srcset="/images/{service.image}-800.webp 800w, /images/{service.image}.webp {service.width}w"
							sizes="(min-width: 64rem) 45vw, 100vw"
							alt={t(`home.serviceSections.${service.key}.imageAlt`)}
							width={service.width}
							height={service.height}
							loading="lazy"
							decoding="async"
						/>
						{#if service.shatter}
							<canvas class="home-service__window" use:pixelWindowBreak aria-hidden="true"></canvas>
						{/if}
					</div>
				</figure>
			</div>
		</section>
	{/each}

	<section class="home-section home-about" aria-labelledby="home-about-title">
		<div class="home-container home-about__content">
			<div class="home-about__copy">
				<p class="home-eyebrow">{t('home.aboutEyebrow')}</p>
				<h2 id="home-about-title">{t('home.aboutTitle')}</h2>
				<p>{t('home.aboutDescription')}</p>
				<a href="/developer-manifesto">
					{t('home.aboutLink')} <span aria-hidden="true">→</span>
				</a>
			</div>
			<div class="home-tools">
				{#each toolGroups as group (group.key)}
					<div class="home-tools__group">
						<h3 id="home-tools-{group.key}">{t(`home.toolGroups.${group.key}`)}</h3>
						<ul class="home-tools__grid" aria-labelledby="home-tools-{group.key}">
							{#each group.tools as tool (tool.name)}
								<li>
									<a class="home-tools__tile" href={tool.url} target="_blank" rel="noopener noreferrer">
										{#if tool.icon}
											<svg viewBox={tool.icon.viewBox ?? '0 0 24 24'} aria-hidden="true">
												<path d={tool.icon.path} transform={tool.icon.transform} />
											</svg>
										{:else}
											<span class="home-tools__initial" aria-hidden="true">{tool.name[0]}</span>
										{/if}
										<span>{tool.name}</span>
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section class="home-section home-contact" aria-labelledby="home-contact-title">
		<div class="home-container home-contact__content">
			<div>
				<p class="home-eyebrow">{t('home.ctaEyebrow')}</p>
				<h2 id="home-contact-title">{t('home.ctaTitle')}</h2>
				<p>{t('home.ctaDescription')}</p>
			</div>
			<a href="/contacts" class="home-contact__action">{t('home.ctaContact')}</a>
		</div>
	</section>
</div>

<style>
	.home-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}

	.home-container {
		width: 100%;
		max-width: 80rem;
		margin-inline: auto;
		padding-inline: 1rem;
	}

	.home-section {
		padding: clamp(4rem, 8vw, 7rem) 0;
	}


	.home-services {
		padding-bottom: clamp(1.5rem, 3vw, 2.5rem);
	}

	.home-section__intro > p:last-child {
		margin: 1.25rem 0 0;
		color: var(--color-text-body);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.7;
	}

	.home-service {
		padding: clamp(4rem, 9vw, 8rem) 0;
		overflow-x: clip;
	}

	.home-service__layout {
		display: grid;
		gap: clamp(3rem, 6vw, 5rem);
		align-items: center;
	}

	.home-service h3 {
		margin: 0;
		color: white;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4.5vw, 3.5rem);
		font-weight: 400;
		line-height: 1.05;
		text-transform: uppercase;
	}

	.home-service__subtitle {
		margin: 0.75rem 0 0;
		color: var(--color-secondary);
		font-family: var(--font-display);
		font-size: clamp(1.25rem, 2.2vw, 1.625rem);
		line-height: 1.25;
		text-transform: uppercase;
	}

	.home-service__lead {
		max-width: 37rem;
		margin: 1.25rem 0 0;
		color: var(--color-text-body);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.7;
	}

	.home-service__points {
		display: grid;
		gap: 0.75rem;
		max-width: 37rem;
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.home-service__points li {
		position: relative;
		padding-left: 1.5rem;
		color: var(--color-text-body);
		font-size: 1rem;
		line-height: 1.6;
	}

	.home-service__points li::before {
		position: absolute;
		top: 0.6em;
		left: 0;
		width: 0.5rem;
		height: 0.5rem;
		background: var(--color-primary);
		content: '';
	}

	/* The art hangs in 3D like a gallery canvas, its outer edge nearest the viewer. */
	.home-service__gallery {
		--tilt: -10deg;
		position: relative;
		order: -1;
		margin: 0;
		padding: 1.5rem;
		perspective: 1000px;
	}

	/* Sparse logo-coloured pixels behind the art, densest at its centre. Two tile sizes keep
	   the repeat from showing. */
	.home-service__gallery::before {
		position: absolute;
		inset: -14% -10%;
		background-image:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' shape-rendering='crispEdges'%3E%3Crect x='56' y='68' width='4' height='4' fill='%2300f0ff' fill-opacity='1'/%3E%3Crect x='64' y='72' width='4' height='4' fill='%2300f0ff' fill-opacity='0.55'/%3E%3Crect x='64' y='60' width='4' height='4' fill='%23ff00ff' fill-opacity='0.55'/%3E%3Crect x='12' y='56' width='4' height='4' fill='%2300f0ff' fill-opacity='0.55'/%3E%3Crect x='8' y='68' width='4' height='4' fill='%23ff00ff' fill-opacity='0.35'/%3E%3Crect x='76' y='48' width='4' height='4' fill='%2300f0ff' fill-opacity='0.55'/%3E%3Crect x='76' y='0' width='4' height='4' fill='%23ff00ff' fill-opacity='0.35'/%3E%3C/svg%3E"),
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='152' height='152' shape-rendering='crispEdges'%3E%3Crect x='72' y='20' width='4' height='4' fill='%2300f0ff' fill-opacity='0.8'/%3E%3Crect x='108' y='96' width='4' height='4' fill='%23ff00ff' fill-opacity='0.8'/%3E%3Crect x='32' y='48' width='4' height='4' fill='%2300f0ff' fill-opacity='1'/%3E%3Crect x='0' y='56' width='4' height='4' fill='%23ff00ff' fill-opacity='1'/%3E%3Crect x='4' y='24' width='4' height='4' fill='%2300f0ff' fill-opacity='1'/%3E%3Crect x='104' y='4' width='4' height='4' fill='%23ff00ff' fill-opacity='1'/%3E%3Crect x='88' y='12' width='4' height='4' fill='%2300f0ff' fill-opacity='0.35'/%3E%3Crect x='148' y='92' width='4' height='4' fill='%23ff00ff' fill-opacity='0.55'/%3E%3Crect x='52' y='92' width='4' height='4' fill='%23ff00ff' fill-opacity='0.8'/%3E%3C/svg%3E");
		background-position: center;
		background-size: 96px 96px, 152px 152px;
		mask-image: radial-gradient(ellipse at center, black 25%, transparent 70%);
		content: '';
	}

	/* Hung back at an angle; when revealed it swings to face the viewer. The Linux art starts
	   inside a pixel window like the Windows logo, which shatters as it swings. The other art
	   is rendered already revealed. */
	.home-service__frame {
		position: relative;
		transform: translateZ(-5rem) rotateY(var(--tilt)) rotateX(3deg);
		transform-style: preserve-3d;
		transition: transform 1100ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.home-service__frame img {
		display: block;
		width: 100%;
		height: auto;
		box-shadow:
			0 2rem 3rem -1.5rem rgba(0, 0, 0, 0.6),
			0 0 0 1px color-mix(in srgb, var(--color-primary) 35%, transparent);
	}

	.home-service__window {
		position: absolute;
		top: -0.75rem;
		left: -0.75rem;
		width: calc(100% + 1.5rem);
		height: calc(100% + 0.75rem + 3.5rem);
		transform: translateZ(1px);
		pointer-events: none;
	}

	.home-service__gallery:global(.is-visible) .home-service__frame {
		transform: translateZ(0) rotateY(calc(var(--tilt) * 0.3)) rotateX(1deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.home-service__frame {
			transition: none;
		}
	}

	.home-eyebrow {
		margin: 0 0 1rem;
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.5;
		text-transform: uppercase;
	}

	.home-section h2 {
		margin: 0;
		color: white;
		font-family: var(--font-display);
		font-size: clamp(2rem, 4.5vw, 3.25rem);
		font-weight: 400;
		letter-spacing: normal;
		line-height: 1.08;
		text-transform: uppercase;
	}

	.home-about__copy > p:not(.home-eyebrow),
	.home-contact p:not(.home-eyebrow) {
		max-width: 37rem;
		margin: 1.25rem 0 0;
		color: var(--color-text-body);
		font-size: clamp(1.0625rem, 1.5vw, 1.1875rem);
		line-height: 1.7;
	}

	.home-about {
		border-block: 1px solid rgba(0, 240, 255, 0.18);
		background: rgba(14, 22, 33, 0.68);
	}

	.home-about__content {
		display: grid;
		gap: clamp(2rem, 6vw, 6rem);
		align-items: center;
	}

	.home-tools {
		display: grid;
		gap: 2rem;
	}

	.home-tools h3 {
		margin: 0 0 0.75rem;
		color: var(--color-secondary);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.home-tools__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.home-tools__tile {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		align-items: center;
		justify-content: center;
		height: 100%;
		min-height: 6rem;
		padding: 1rem 0.5rem;
		border: 1px solid rgba(0, 240, 255, 0.16);
		background: var(--color-background-dark);
		color: var(--color-text-body);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.3;
		text-align: center;
		text-decoration: none;
		transition: border-color 150ms, color 150ms;
	}

	.home-tools__tile:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}

	.home-tools__tile svg,
	.home-tools__initial {
		width: 1.75rem;
		height: 1.75rem;
		color: var(--color-primary);
		transition: color 150ms;
	}

	/* Height-led so wide wordmarks such as FuriLabs keep their proportions. */
	.home-tools__tile svg {
		width: auto;
		max-width: 100%;
		fill: currentColor;
	}

	.home-tools__initial {
		font-family: var(--font-display);
		font-size: 2rem;
		line-height: 1.75rem;
		text-align: center;
	}

	.home-tools__tile:hover {
		border-color: var(--color-secondary);
		color: white;
	}

	.home-tools__tile:hover svg,
	.home-tools__tile:hover .home-tools__initial {
		color: var(--color-secondary);
	}

	.home-about__copy > a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-top: 1.25rem;
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
	}

	.home-service__link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-top: 1.25rem;
		color: var(--color-primary);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
	}

	.home-about__copy > a:hover,
	.home-service__link:hover {
		color: white;
		text-decoration: underline;
		text-underline-offset: 0.25rem;
	}

	.home-about__copy > a:focus-visible,
	.home-contact__action:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 3px;
	}

	.home-service__link:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 3px;
	}

	.home-contact {
		position: relative;
		overflow: hidden;
	}

	.home-contact::after {
		position: absolute;
		top: 1.5rem;
		right: max(1rem, calc((100% - 80rem) / 2));
		width: clamp(3rem, 11vw, 9rem);
		height: 3px;
		background: var(--color-secondary);
		content: '';
	}

	.home-contact__content {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		align-items: flex-start;
	}

	.home-contact__action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		padding: 0.75rem 1.25rem;
		background: var(--color-primary);
		color: var(--color-background-dark);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
	}

	.home-contact__action:hover {
		background: white;
	}

	@media (min-width: 40rem) {
		.home-container {
			padding-inline: 1.5rem;
		}
	}

	@media (min-width: 48rem) {
		.home-contact__content {
			flex-direction: row;
			align-items: end;
			justify-content: space-between;
		}
	}

	@media (min-width: 64rem) {
		.home-container {
			padding-inline: 2rem;
		}

		.home-service__layout {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		}

		.home-service--art-left .home-service__layout {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		}

		.home-service--art-right .home-service__gallery {
			--tilt: -22deg;
			order: 0;
		}

		.home-service--art-left .home-service__gallery {
			--tilt: 22deg;
		}

		.home-about__content {
			grid-template-columns: minmax(16rem, 0.7fr) minmax(0, 1.3fr);
			align-items: start;
		}

		.home-about__copy {
			position: sticky;
			top: 6rem;
		}
	}
</style>
