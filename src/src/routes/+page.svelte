<script lang="ts">
	import { t, tObj } from '$lib/i18n';
	import Hero from '$lib/components/Hero.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import TiltedArt from '$lib/components/TiltedArt.svelte';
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

	// Side each illustration hangs on. `flat` art is shown upright; a `cutout` is a transparent
	// image that needs an edge light instead of a frame.
	type Service = {
		key: string;
		href: string;
		image: string;
		width: number;
		height: number;
		side: 'left' | 'right';
		flat?: boolean;
		cutout?: boolean;
		backdrop: 'pixels' | 'none';
		extension?: { src: string; x: number; y: number; front?: boolean };
	};
	const services: Service[] = [
		{
			key: 'linux',
			href: '/services#linux',
			image: 'linux-workstation',
			width: 1102,
			height: 1399,
			side: 'right',
			flat: true,
			cutout: true,
			backdrop: 'none'
		},
		{
			key: 'privacy',
			href: '/contacts',
			image: 'borg-cube-over-a-pixel-sunset',
			width: 1672,
			height: 941,
			side: 'left',
			backdrop: 'none',
			// Clouds grown from those touching the art's edges (scripts/cloud-edge.py).
			extension: { src: '/images/backdrops/borg-cube-cloud-edge.svg', x: 17.1875, y: 22.2222 }
		},
		{
			key: 'inwd',
			href: '/services#inwd',
			// The inwd.org homepage hero painting (site/assets/board-1).
			image: 'inwd-board',
			width: 1448,
			height: 1086,
			side: 'right',
			flat: true,
			backdrop: 'none'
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
		<div class="page-container">
			<div class="home-section__intro">
				<p class="section-eyebrow">{t('home.servicesEyebrow')}</p>
				<h2 id="home-services-title" class="section-title">{t('home.servicesTitle')}</h2>
				<p class="section-lead">{t('home.servicesDescription')}</p>
			</div>
		</div>
	</section>

	{#each services as service (service.key)}
		<section
			id="home-service-{service.key}"
			class="home-service home-service--art-{service.side}"
			aria-labelledby="home-service-{service.key}-title"
		>
			<div class="page-container home-service__layout">
				<div class="home-service__copy">
					<h3 id="home-service-{service.key}-title">{t(`home.serviceSections.${service.key}.title`)}</h3>
					<p class="home-service__subtitle">{t(`home.serviceSections.${service.key}.subtitle`)}</p>
					<p class="section-lead">{t(`home.serviceSections.${service.key}.lead`)}</p>
					<ul class="section-points">
						{#each tObj<string[]>(`home.serviceSections.${service.key}.points`) ?? [] as point}
							<li>{point}</li>
						{/each}
					</ul>
					<a href={service.href} class="btn-action">
						{t(`home.serviceSections.${service.key}.linkLabel`)} <span aria-hidden="true">→</span>
					</a>
				</div>
				<div class="home-service__art">
					{#if service.flat}
						<img
							class="home-service__flat"
							class:home-service__flat--cutout={service.cutout}
							src="/images/{service.image}.webp"
							srcset="/images/{service.image}-800.webp 800w, /images/{service.image}.webp {service.width}w"
							sizes="(min-width: 64rem) 40vw, 100vw"
							alt={t(`home.serviceSections.${service.key}.imageAlt`)}
							width={service.width}
							height={service.height}
							loading="lazy"
							decoding="async"
						/>
					{:else}
						<TiltedArt
							src="/images/{service.image}.webp"
							srcset="/images/{service.image}-800.webp 800w, /images/{service.image}.webp {service.width}w"
							sizes="(min-width: 64rem) 45vw, 100vw"
							alt={t(`home.serviceSections.${service.key}.imageAlt`)}
							width={service.width}
							height={service.height}
							side={service.side}
							backdrop={service.backdrop}
							extension={service.extension}
						/>
					{/if}
				</div>
			</div>
		</section>
	{/each}

	<section class="home-section home-about" aria-labelledby="home-about-title">
		<div class="page-container home-about__content">
			<div class="home-about__copy">
				<p class="section-eyebrow">{t('home.aboutEyebrow')}</p>
				<h2 id="home-about-title" class="section-title">{t('home.aboutTitle')}</h2>
				<p class="section-lead">{t('home.aboutDescription')}</p>
				<a href="/developer-manifesto" class="btn-action">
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
		<div class="page-container home-contact__content">
			<div>
				<p class="section-eyebrow">{t('home.ctaEyebrow')}</p>
				<h2 id="home-contact-title" class="section-title">{t('home.ctaTitle')}</h2>
				<p class="section-lead">{t('home.ctaDescription')}</p>
			</div>
			<a href="/contacts" class="btn-action">{t('home.ctaContact')}</a>
		</div>
	</section>
</div>

<style>
	.home-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}

	.home-section {
		padding: clamp(4rem, 8vw, 7rem) 0;
	}


	.home-services {
		padding-bottom: clamp(1.5rem, 3vw, 2.5rem);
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

	/* Art leads on small screens; on wide ones it hangs on the side the data names. */
	.home-service__art {
		order: -1;
	}

	.home-service__flat {
		display: block;
		width: 100%;
		height: auto;
		box-shadow:
			0 2rem 3rem -1.5rem rgba(0, 0, 0, 0.6),
			0 0 0 1px color-mix(in srgb, var(--color-primary) 35%, transparent);
	}

	/* A black cut-out on a dark page: a faint cyan edge light keeps its outline readable. */
	.home-service__flat--cutout {
		width: min(100%, 30rem);
		margin-inline: auto;
		box-shadow: none;
		filter: drop-shadow(0 0 1px rgba(0, 240, 255, 0.55)) drop-shadow(0 1.5rem 2rem rgba(0, 0, 0, 0.6));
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

	.home-contact__content .btn-action {
		margin-top: 0;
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

	@media (min-width: 48rem) {
		.home-contact__content {
			flex-direction: row;
			align-items: end;
			justify-content: space-between;
		}
	}

	@media (min-width: 64rem) {
		.home-service__layout {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		}

		.home-service--art-left .home-service__layout {
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		}

		.home-service--art-right .home-service__art {
			order: 0;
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
