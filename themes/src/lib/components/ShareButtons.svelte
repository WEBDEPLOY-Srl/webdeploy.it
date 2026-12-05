<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import { browser } from '$app/env';
	import { logShare } from '$lib/utils/logger';
	import { createStoryImage } from '$lib/utils/storyImage';

	interface Props {
		/** Canonical URL of the article */
		url: string;
		title: string;
		date: string;
		/** Featured image path, used for the Instagram Story card */
		image: string;
	}

	let { url, title, date, image }: Props = $props();

	// Toast state for clipboard fallback messages
	let toastMessage = $state('');
	let toastVisible = $state(false);
	let toastTimeout: ReturnType<typeof setTimeout> | null = null;

	// Story card prepared ahead of time: the share sheet must open within the click's user activation
	let storyFile: File | null = null;

	/**
	 * Phones and tablets only: Instagram Stories can't be created from a computer
	 */
	function isMobileDevice(): boolean {
		if (!browser) return false;
		const ua = navigator.userAgent;
		// iPadOS reports itself as Macintosh
		return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
	}

	onMount(() => {
		if (!isMobileDevice() || !navigator.canShare) {
			logShare.log('Story card skipped: not a mobile device or no Web Share');
			return;
		}
		createStoryImage({ title, date, image, url })
			.then((file) => {
				if (navigator.canShare({ files: [file] })) {
					storyFile = file;
					logShare.log('Story card ready for sharing');
				} else {
					logShare.log('Story card not shareable on this browser');
				}
			})
			.catch((err) => logShare.error('Story card generation failed:', err));
	});

	/**
	 * Shows a toast notification that auto-dismisses after 3 seconds
	 */
	function showToast(message: string) {
		if (toastTimeout) {
			clearTimeout(toastTimeout);
		}
		toastMessage = message;
		toastVisible = true;
		logShare.log('Toast shown:', message);

		toastTimeout = setTimeout(() => {
			toastVisible = false;
			toastMessage = '';
		}, 3000);
	}

	/**
	 * Copies text to clipboard with fallback for older browsers
	 */
	async function copyToClipboard(text: string): Promise<boolean> {
		if (!browser) return false;

		try {
			if (navigator.clipboard && navigator.clipboard.writeText) {
				await navigator.clipboard.writeText(text);
				logShare.log('Copied to clipboard via Clipboard API');
				return true;
			}

			const textArea = document.createElement('textarea');
			textArea.value = text;
			textArea.style.position = 'fixed';
			textArea.style.left = '-9999px';
			textArea.style.top = '-9999px';
			document.body.appendChild(textArea);
			textArea.focus();
			textArea.select();

			const successful = document.execCommand('copy');
			document.body.removeChild(textArea);

			if (successful) {
				logShare.log('Copied to clipboard via execCommand fallback');
				return true;
			}
			return false;
		} catch (err) {
			logShare.log('Clipboard copy failed:', err);
			return false;
		}
	}

	/**
	 * Gets the canonical URL, falling back to current location
	 */
	function getArticleUrl(): string {
		if (!browser) return url;

		const canonicalLink = document.querySelector('link[rel="canonical"]');
		if (canonicalLink) {
			const href = canonicalLink.getAttribute('href');
			if (href) return href;
		}
		return window.location.href;
	}

	/**
	 * Adds Matomo campaign parameters, so visits from Instagram are attributed even
	 * when the in-app browser sends no referrer: campaign news-<slug>, keyword = placement.
	 */
	function campaignUrl(articleUrl: string, keyword: string): string {
		const tagged = new URL(articleUrl);
		const slug = tagged.pathname.split('/').filter(Boolean).pop() ?? 'news';
		tagged.searchParams.set('mtm_campaign', `news-${slug}`);
		tagged.searchParams.set('mtm_kwd', keyword);
		return tagged.toString();
	}

	/**
	 * Opens a centered popup window for sharing
	 */
	function openSharePopup(shareUrl: string, name: string, width: number, height: number): Window | null {
		if (!browser) return null;

		const left = Math.round((window.innerWidth - width) / 2 + window.screenX);
		const top = Math.round((window.innerHeight - height) / 2 + window.screenY);

		const features = [
			`width=${width}`,
			`height=${height}`,
			`left=${left}`,
			`top=${top}`,
			'menubar=no',
			'toolbar=no',
			'location=no',
			'status=no',
			'resizable=yes',
			'scrollbars=yes'
		].join(',');

		return window.open(shareUrl, name, features);
	}

	/**
	 * Handles LinkedIn share via popup window
	 */
	function shareOnLinkedIn() {
		const articleUrl = getArticleUrl();
		const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;

		const popup = openSharePopup(linkedInUrl, 'linkedin-share', 600, 600);

		if (popup) {
			logShare.log('LinkedIn share dialog opened');
		} else {
			logShare.log('LinkedIn popup blocked, falling back to new tab');
			window.open(linkedInUrl, '_blank', 'noopener,noreferrer');
			showToast(t('news.popupBlocked'));
		}
	}

	/**
	 * Instagram: on mobile, copies the link and opens the system share sheet with the
	 * story card, so the user picks Instagram › Story and adds the link sticker.
	 * On a computer it only copies the link.
	 */
	async function shareOnInstagram() {
		if (!isMobileDevice()) {
			const articleUrl = campaignUrl(getArticleUrl(), 'instagram');
			logShare.log('Instagram share on desktop: copying link only');
			const copied = await copyToClipboard(articleUrl);
			showToast(copied ? t('news.instagramDesktop') : t('news.copyFailed'));
			return;
		}

		const articleUrl = campaignUrl(getArticleUrl(), 'instagram-story');

		// Start the copy inside the click, before the share sheet takes focus
		const copying = copyToClipboard(articleUrl);

		try {
			if (storyFile) {
				await navigator.share({ files: [storyFile] });
				logShare.log('Story card shared via Web Share API');
			} else if (navigator.share) {
				await navigator.share({ title, text: t('news.shareText'), url: articleUrl });
				logShare.log('Story card unavailable, shared the link via Web Share API');
			} else {
				logShare.log('Web Share API not available, link copied only');
			}
		} catch (err: unknown) {
			if (err instanceof Error && err.name === 'AbortError') {
				logShare.log('User cancelled share dialog');
				return;
			}
			logShare.log('Web Share failed, link copied only:', err);
		}

		const copied = await copying;
		if (!copied) {
			showToast(t('news.copyFailed'));
		} else {
			showToast(storyFile ? t('news.instagramStoryLinkCopied') : t('news.linkCopied'));
		}
	}
</script>

<div class="share-panel" role="group" aria-label={t('news.share')}>
	<span class="share-panel__label">{t('news.share')}</span>
	<div class="share-panel__actions">
		<button type="button" onclick={shareOnLinkedIn} class="share-panel__button" aria-label={t('news.shareOnLinkedIn')}>
			<span class="pixel-icon pixel-icon-linkedin" aria-hidden="true"></span>
			LinkedIn
		</button>
		<button type="button" onclick={shareOnInstagram} class="share-panel__button" aria-label={t('news.shareOnInstagram')}>
			<span class="pixel-icon pixel-icon-instagram" aria-hidden="true"></span>
			Instagram
		</button>
	</div>
</div>

{#if toastVisible}
	<div class="share-toast" role="alert" aria-live="polite">
		{toastMessage}
	</div>
{/if}

<style>
	.share-panel {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.8rem 1rem;
		color: var(--editorial-muted, #4b5f6c);
		font-family: var(--font-sans);
	}

	.share-panel__label {
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.75rem;
	}

	.share-panel__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.share-panel__button {
		display: inline-flex;
		min-height: 2.7rem;
		align-items: center;
		gap: 0.55rem;
		padding: 0.55rem 0.8rem;
		border: 1px solid var(--editorial-rule, #dfe2dd);
		background: transparent;
		color: var(--editorial-ink, #172d40);
		font-family: var(--font-sans);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: border-color 160ms ease, color 160ms ease, background-color 160ms ease;
	}

	.share-panel__button:hover {
		border-color: var(--editorial-accent, #934844);
		background: var(--editorial-accent, #934844);
		color: #fff;
	}

	.share-panel__button:focus-visible {
		outline: 3px solid var(--editorial-accent, #934844);
		outline-offset: 0.2rem;
	}

	.share-panel__button :global(.pixel-icon) {
		font-size: 1rem;
	}

	.share-toast {
		position: fixed;
		z-index: 100;
		inset: auto 1rem 1.25rem;
		width: fit-content;
		max-width: min(36rem, calc(100vw - 2rem));
		margin-inline: auto;
		padding: 0.9rem 1.1rem;
		background: var(--editorial-ink, #172d40);
		color: #fff;
		font-family: var(--font-sans);
		font-size: 0.9rem;
		line-height: 1.45;
		box-shadow: 0 0.5rem 1.5rem rgb(23 45 64 / 18%);
	}

	@media (prefers-reduced-motion: reduce) {
		.share-panel__button {
			transition: none;
		}
	}
</style>
