<script lang="ts">
	import { t } from '$lib/i18n';
</script>

<section class="contact-invitation" aria-labelledby="contact-band-title">
	<div class="contact-invitation__inner">
		<div>
			<h2 id="contact-band-title">{t('home.ctaTitle')}</h2>
			<p>{t('home.ctaDescription')}</p>
		</div>
		<a href="/contacts">{t('home.ctaContact')} <span aria-hidden="true">→</span></a>
	</div>
</section>

<style>
	.contact-invitation {background:#eef2f1; color:#172d40; border-block:1px solid #d9e1df;}
	.contact-invitation__inner {max-width:80rem; margin:auto; padding:clamp(2.5rem,6vw,5rem) clamp(1.25rem,5vw,4rem); display:flex; justify-content:space-between; gap:2rem; align-items:center;}
	h2 {font:500 clamp(2.9rem,5.5vw,5rem)/.98 'Cormorant Garamond',Georgia,serif;letter-spacing:-.04em;}
	p {margin-top:1rem;max-width:48ch;color:#425a65;font:1rem/1.5 var(--font-sans);}
	a {display:inline-flex;gap:1rem;align-items:center;min-height:3rem;padding:.8rem 1.1rem;background:#172d40;color:white;font:500 .92rem/1.3 var(--font-sans);}
	a:hover {background:#294559;} a:focus-visible{outline:2px solid #256b78;outline-offset:3px;}
	@media(max-width:42rem){.contact-invitation__inner{flex-direction:column;align-items:flex-start;}}
</style>
