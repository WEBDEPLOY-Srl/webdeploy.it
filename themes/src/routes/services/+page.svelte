<script lang="ts">
	import { t } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import Seo from '$lib/components/Seo.svelte';
	import ContactBand from '$lib/components/ContactBand.svelte';
	import ToolTiles from '$lib/components/ToolTiles.svelte';
	import WorkstationDemo from '$lib/components/WorkstationDemo.svelte';

	type Art = { src: string; width: number; height: number; style: string };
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
			art: { src: '/design-art/managed-host.webp', width: 700, height: 568, style: 'managed-host' }
		},
		{
			key: 'backup',
			href: '/services/backup',
			side: 'right',
			art: { src: '/design-art/data-archive.webp', width: 700, height: 700, style: 'data-archive' }
		},
		{
			key: 'kiosk',
			href: '/totem',
			side: 'left',
			art: { src: '/design-art/application.webp', width: 700, height: 700, style: 'application' }
		},
		{ key: 'consulting', href: '/services/consulting', side: 'right' }
	];
</script>

<Seo title={t('services.title')} description={t('services.metaDescription')} image="/images/og/services.jpg" />

<div class="services-page service-editorial service-catalog">
	<section class="home-section home-services service-catalog__intro" aria-labelledby="services-title">
		<div class="page-container">
			<p class="section-eyebrow">{t('services.eyebrow')}</p>
			<h1 id="services-title" class="section-title">{t('services.heading')}</h1>
			<p class="section-lead">{t('services.intro')}</p>
		</div>
	</section>

	{#each services as service (service.key)}
		<section
			id={service.key}
			class="home-service home-service--art-{service.side} service-catalog__service service-catalog__service--{service.key}"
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
						<div class="design-art-stage design-art-stage--{service.art.style}">
							<img
								src={service.art.src}
								alt=""
								width={service.art.width}
								height={service.art.height}
								sizes="(min-width: 64rem) 38rem, 90vw"
								loading="lazy"
								decoding="async"
							/>
						</div>
					{:else}
						<ToolTiles label={t('services.cards.consulting.toolsLabel')} />
					{/if}
				</figure>
			</div>
		</section>
	{/each}

	<ContactBand />
</div>
