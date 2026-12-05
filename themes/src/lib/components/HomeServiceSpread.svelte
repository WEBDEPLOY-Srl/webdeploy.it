<script lang="ts">
	const services = [
		{ name: 'Linux workstations', image: 'linux', href: '/services/linux-workstations',
			copy: 'Try your team’s software and devices on a pilot workstation before anyone switches to Linux.',
			link: 'See the migration process' },
		{ name: 'Encrypted backups', image: 'data-archive', href: '/services/backup',
			copy: 'BorgBackup encrypts data on your machines. We test a restore every month.',
			link: 'How backups work' },
		{ name: 'Managed infrastructure', image: 'managed-host', href: 'https://inwd.org',
			copy: 'Keep the hosts you already run. With inWD, we monitor their health, apply patches and record changes in Git.',
			link: 'Explore inWD' }
	];
</script>

<section id="proposal" class="collection" aria-labelledby="collection-title">
	<div class="collection__inner">
		<h2 id="collection-title">From workstations <em>to servers.</em></h2>

		<div class="collection__prints">
			{#each services as service (service.image)}
				<article class="print">
					<a href={service.href} class="print__link">
						<div class="print__mount">
							<div class="print__mat">
								<div class="print__art">
									<img src={'/design-art/' + service.image + '.webp'} alt="" width="700" height={service.image === 'managed-host' ? 568 : 700} decoding="async" loading="lazy" />
								</div>
							</div>
						</div>
						<div class="print__caption">
							<h3>{service.name}</h3>
							<p>{service.copy}</p>
							<span class="print__action">{service.link} <span aria-hidden="true">{service.href.startsWith('https:') ? '↗' : '→'}</span></span>
						</div>
					</a>
				</article>
			{/each}
		</div>
	</div>
</section>

<style>
	.collection {
		--ink: #172d40;
		--action: #823d39;
		background: #fff;
		border-bottom: 1px solid #d4cfc3;
		color: var(--ink);
		font-family: var(--font-sans);
		scroll-margin-top: 4.75rem;
	}
	.collection__inner {
		width: min(100%, 94rem);
		margin-inline: auto;
		padding: clamp(3rem, 5.2vw, 5.25rem) clamp(1.3rem, 5.5vw, 5.7rem) clamp(2rem, 3.8vw, 4rem);
	}
	h2, h3 {color: var(--ink); font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 500;}
	h2 {font-size: clamp(3.2rem, 6.35vw, 6.65rem); line-height: .95; letter-spacing: -.05em; margin: 0; text-wrap: balance;}
	h2 em {font-weight: 500; white-space: nowrap;}
	.collection__prints {display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: clamp(1.25rem,3vw,3.25rem); margin: clamp(2rem,3.8vw,4rem) 0 2.25rem;}
	.print {--angle:-2.8deg; min-width:0;}
	.print:nth-child(2) {--angle:1.8deg;}
	.print:nth-child(3) {--angle:-1deg;}
	.print__link {height:100%; display:grid; grid-template-rows:auto 1fr; text-decoration:none; color:inherit;}
	.print__mount {padding:.3rem clamp(.4rem,1vw,1rem) 1.3rem;}
	.print__mat {
		--mat-edge:clamp(.75rem,1.15vw,1.25rem);
		position:relative;
		padding:var(--mat-edge);
		transform:translateY(0) rotate(var(--angle));
		pointer-events:none;
	}
	.print__mat::before {
		content:'';
		position:absolute;
		inset:0;
		background: #f6eddf url('/design-art/paper-grain.png') repeat 0 0 / 24px 24px;
		opacity:.6;
		/* The half-circles cut into the sheet edge, like perforations in a printed stamp. */
		--perforation: radial-gradient(circle at center, transparent 0 2.3px, #000 2.7px);
		mask: var(--perforation) 0 -5px / 10px 10px repeat-x,
		      var(--perforation) 0 calc(100% + 5px) / 10px 10px repeat-x,
		      var(--perforation) -5px 0 / 10px 10px repeat-y,
		      var(--perforation) calc(100% + 5px) 0 / 10px 10px repeat-y,
		      linear-gradient(#000 0 0) center / calc(100% - 10px) calc(100% - 10px) no-repeat;
	}
	.print__mat::after {content:''; position:absolute; inset:var(--mat-edge); border:1px solid rgb(100 109 97 / .55);}
	.print__art {position:relative; aspect-ratio:1.4;}
	.print__art img {position:absolute;inset:0;display:block;width:100%;height:100%;padding:.5rem;object-fit:contain;}
	.print__caption {display:flex;flex-direction:column;align-items:flex-start; padding-top:.65rem;}
	h3 {font-size:clamp(1.9rem,3vw,3.25rem); line-height:1.02; letter-spacing:-.04em; margin:0;}
	.print__caption p {margin:.75rem 0 1rem;max-width:36ch;font-size:clamp(.95rem,1.15vw,1.05rem);line-height:1.55;color:#384d57;}
	.print__action {margin-top:auto; color:var(--action); display:inline-flex;gap:.65rem;align-items:center;font-size:.91rem;font-weight:550;text-decoration:underline;text-underline-offset:.27em;}
	.print__link:focus-visible {outline:2px solid #256b78;outline-offset:5px;}
	@media(hover:hover) and (prefers-reduced-motion:no-preference) {
		.print__mat {will-change:transform; transition:transform 220ms ease-out;}
		.print__link:hover .print__mat {transform:translateY(-3px) rotate(0deg);}
	}
	@media (max-width:48rem) {
		.collection__prints {display:block;margin-top:1.55rem;}
		.print + .print {border-top:1px solid #d0ccbf;}
		.print__link {grid-template: auto / minmax(0,.83fr) minmax(0,1.17fr);gap:clamp(.9rem,4vw,1.8rem);align-items:center;padding-block:1.45rem;}
		.print__mount {padding:0 .2rem;}
		.print__mat {--mat-edge:.65rem;}
		.print__art {aspect-ratio:.94;}
		.print__art img {padding:.2rem;}
		.print__caption {padding:0;}
		h3 {font-size:clamp(1.72rem,5.7vw,2.5rem);}
		.print__caption p {font-size:.92rem;line-height:1.42;margin:.5rem 0 .75rem;}
		.print__action {font-size:.84rem;}
		.collection__prints {margin-bottom:.65rem;}
	}
</style>
