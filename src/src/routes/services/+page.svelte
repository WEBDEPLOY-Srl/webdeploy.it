<script lang="ts">
	import { t } from '$lib/i18n';
	import Seo from '$lib/components/Seo.svelte';
	import ContactBand from '$lib/components/ContactBand.svelte';
	import WorkstationDemo from '$lib/components/WorkstationDemo.svelte';
	import ToolTiles from '$lib/components/ToolTiles.svelte';

	type Art = { src: string; srcset?: string; width: number; height: number; style: string };
	type Service = {
		key: 'linux' | 'inwd' | 'backup' | 'kiosk' | 'consulting';
		href: string;
		external?: boolean;
		side: 'left' | 'right';
		art?: Art;
	};
	const services: Service[] = [
		{
			key: 'linux',
			href: '/services/linux-workstations',
			side: 'right'
		},
		{
			key: 'inwd',
			href: 'https://inwd.org',
			external: true,
			side: 'left',
			art: {
				src: '/images/inwd-trunk-rack.webp',
				srcset: '/images/inwd-trunk-rack-500.webp 500w, /images/inwd-trunk-rack.webp 907w',
				width: 907,
				height: 1026,
				style: 'icon'
			}
		},
		{
			key: 'backup',
			href: '/services/backup',
			side: 'right',
			// Official BorgBackup logo, recoloured; notices in the SVG and the licence file.
			art: { src: '/images/borgbackup-logo.svg', width: 320, height: 133, style: 'logo' }
		},
		{
			key: 'kiosk',
			href: '/totem',
			side: 'left',
			art: { src: '/images/inwd-kiosk-photo.webp', width: 898, height: 1752, style: 'photo' }
		},
		{ key: 'consulting', href: '/services/consulting', side: 'right' }
	];
</script>

<Seo title={t('services.title')} description={t('services.metaDescription')} image="/images/og/services.jpg" />

<div class="services-page">
	<section class="home-section home-services" aria-labelledby="services-title">
		<div class="page-container">
			<p class="section-eyebrow">{t('services.eyebrow')}</p>
			<h1 id="services-title" class="section-title">{t('services.heading')}</h1>
			<p class="section-lead">{t('services.intro')}</p>
		</div>
	</section>

	{#each services as service (service.key)}
		<section
			id={service.key}
			class="home-service home-service--art-{service.side}"
			aria-labelledby="service-{service.key}-title"
		>
			<div class="page-container home-service__layout">
				<div class="home-service__copy">
					<h2 id="service-{service.key}-title">{t(`services.cards.${service.key}.title`)}</h2>
					<p class="home-service__subtitle">{t(`services.cards.${service.key}.subtitle`)}</p>
					<p class="section-lead">{t(`services.cards.${service.key}.summary`)}</p>
					<a href={service.href} class="btn-action">
						{t(`services.cards.${service.key}.cta`)}
						<span aria-hidden="true">{service.external ? '↗' : '→'}</span>
					</a>
				</div>
				<figure class="home-service__art">
					{#if service.key === 'linux'}
						<WorkstationDemo />
					{:else if service.art}
						<img
							class="home-service__image home-service__image--{service.art.style}"
							src={service.art.src}
							srcset={service.art.srcset}
							sizes={service.art.srcset ? '(min-width: 64rem) 40vw, 100vw' : undefined}
							alt={t(`services.cards.${service.key}.imageAlt`)}
							width={service.art.width}
							height={service.art.height}
							loading="lazy"
							decoding="async"
						/>
					{:else}
						<ToolTiles label={t('services.cards.consulting.toolsLabel')} />
					{/if}
				</figure>
			</div>
		</section>
	{/each}

	<ContactBand />
</div>

<style>
	.services-page {
		font-family: var(--font-reading, system-ui, sans-serif);
	}
</style>
