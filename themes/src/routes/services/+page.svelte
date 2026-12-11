<script lang="ts">
	import { t } from '$lib/i18n';
	import '$lib/service-editorial.css';
	import '../../../../src/assets/css/pages/services.css';
	import Seo from '$lib/components/Seo.svelte';

	type ServiceKey = 'linux' | 'inwd' | 'backup' | 'kiosk' | 'consulting';
	type Service = { key: ServiceKey; href: string; icon: string; width: number; height: number; external?: boolean };
	const services: Service[] = [
		{ key: 'linux', href: '/services/linux-workstations', icon: 'linux', width: 700, height: 700 },
		{ key: 'inwd', href: 'https://inwd.org', icon: 'managed-host', width: 700, height: 568, external: true },
		{ key: 'backup', href: '/services/backup', icon: 'data-archive', width: 700, height: 700 },
		{ key: 'kiosk', href: '/totem', icon: 'application', width: 700, height: 700 },
		{ key: 'consulting', href: '/services/consulting', icon: 'people', width: 700, height: 700 }
	];
</script>

<Seo title={t('services.title')} description={t('services.metaDescription')} image="/images/og/services.jpg" />

<div class="services-page service-editorial services-overview">
	<section class="services-overview__intro" aria-labelledby="services-title">
		<div class="page-container services-overview__intro-layout">
			<h1 id="services-title" class="section-title">{t('services.heading')}</h1>
			<p class="section-lead">{t('services.intro')}</p>
		</div>
	</section>

	<div class="page-container services-overview__list">
		{#each services as service (service.key)}
			<section
				id={service.key}
				class="services-overview__item"
				aria-labelledby={'service-' + service.key + '-title'}
			>
				<figure class="services-overview__art">
					<img
						src={'/design-art/' + service.icon + '.webp'}
						width={service.width}
						height={service.height}
						alt=""
						loading="lazy"
						decoding="async"
					/>
				</figure>
				<div class="services-overview__copy">
					<h2 id={'service-' + service.key + '-title'}>{t(`services.cards.${service.key}.title`)}</h2>
					<p>{t(`services.cards.${service.key}.summary`)}</p>
				</div>
				<a class="services-overview__link" href={service.href}>
					{t(`services.cards.${service.key}.cta`)}
					<span aria-hidden="true">{service.external ? '↗' : '→'}</span>
				</a>
			</section>
		{/each}
	</div>

	<section class="services-overview__enquiry" aria-labelledby="services-enquiry-title">
		<div class="page-container services-overview__enquiry-inner">
			<h2 id="services-enquiry-title">{t('services.enquiryTitle')}</h2>
			<a class="btn-action" href="mailto:info@webdeploy.it">{t('services.enquiry')}</a>
		</div>
	</section>
</div>
