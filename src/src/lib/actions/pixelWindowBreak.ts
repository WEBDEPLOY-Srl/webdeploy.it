import { logAnimation } from '$lib/utils/logger';

/**
 * Svelte action that draws a Windows-logo style window (border plus centre cross) in pixel
 * blocks, in the logo colours, over the image that precedes the canvas. When the parent figure
 * scrolls into view it gets the 'is-visible' class, the window shatters and every line,
 * sides included, falls and settles into heaps below. The heaps are then garbage collected:
 * marked (flash white) and swept away left to right, leaving the bare image.
 *
 * Usage: <canvas use:pixelWindowBreak class="..."></canvas> placed after the <img>,
 * both inside the same positioned frame, inside a <figure>.
 */

type Block = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	delay: number;
	settled: boolean;
	cross: boolean;
};

const PIXEL = 6;
const GRAVITY = 0.0022; // px per ms²
const BREAK_DELAY = 450; // lets the window swing forward before it shatters
const COLLECT_DELAY = 900;
const MARK_DURATION = 220;
const SWEEP_DURATION = 700;

export function pixelWindowBreak(
	canvas: HTMLCanvasElement,
	options: { threshold?: number } = {}
) {
	const { threshold = 0.35 } = options;
	const figure = canvas.closest('figure');
	const image = canvas.parentElement?.querySelector('img');
	const ctx = canvas.getContext('2d');
	if (!figure || !image || !ctx) {
		return { destroy() {} };
	}

	const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	let blocks: Block[] = [];
	let stacks = new Map<number, number>();
	let broken = false;
	let marked = false;
	let sweepX = -1;
	let frame = 0;
	let breakTimer = 0;
	let collectTimer = 0;
	let start = 0;
	let last = 0;

	function layout() {
		const dpr = window.devicePixelRatio || 1;
		canvas.width = Math.round(canvas.clientWidth * dpr);
		canvas.height = Math.round(canvas.clientHeight * dpr);
		ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

		// offset* ignore 3D transforms, so this is the image box in canvas coordinates.
		const x0 = image!.offsetLeft - canvas.offsetLeft;
		const y0 = image!.offsetTop - canvas.offsetTop;
		const width = image!.offsetWidth;
		const height = image!.offsetHeight;
		const cx = x0 + width / 2;
		const cy = y0 + height / 2;
		const reach = Math.hypot(width, height) / 2;

		blocks = [];
		stacks = new Map();
		const add = (x: number, y: number, cross: boolean) => {
			const distance = Math.hypot(x - cx, y - cy) / reach;
			blocks.push({
				x,
				y,
				vx: ((x - cx) / reach) * 0.12 + (Math.random() - 0.5) * 0.18,
				vy: -Math.random() * 0.22,
				delay: distance * 260 + Math.random() * 220,
				settled: false,
				cross
			});
		};

		const half = PIXEL / 2;
		for (let x = x0; x <= x0 + width; x += PIXEL) {
			add(x - half, y0 - half, false);
			add(x - half, cy - half, true);
			add(x - half, y0 + height - half, false);
		}
		for (let y = y0 + PIXEL; y < y0 + height; y += PIXEL) {
			add(x0 - half, y - half, false);
			add(cx - half, y - half, true);
			add(x0 + width - half, y - half, false);
		}
	}

	function step(dt: number, elapsed: number) {
		const ground = canvas.clientHeight - PIXEL;
		const maxX = canvas.clientWidth - PIXEL;
		const lastColumn = Math.floor(maxX / PIXEL);
		const height = (column: number) => stacks.get(column) ?? 0;
		let moving = false;
		for (const block of blocks) {
			if (block.settled) continue;
			moving = true;
			if (elapsed < block.delay) continue;
			block.vy += GRAVITY * dt;
			block.x = Math.min(Math.max(block.x + block.vx * dt, 0), maxX);
			block.y += block.vy * dt;
			let column = Math.round(block.x / PIXEL);
			if (block.y < ground - height(column) * PIXEL) continue;
			// Slide off taller piles like sand, otherwise a falling vertical line restacks in place.
			for (;;) {
				const lower = [column - 1, column + 1].filter(
					(next) => next >= 0 && next <= lastColumn && height(next) < height(column)
				);
				if (lower.length === 0) break;
				column = lower[Math.floor(Math.random() * lower.length)];
			}
			block.x = column * PIXEL;
			block.y = ground - height(column) * PIXEL;
			block.settled = true;
			stacks.set(column, height(column) + 1);
		}
		return moving;
	}

	function draw() {
		ctx!.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
		// Logo colours: cyan outer border, magenta centre cross.
		const style = getComputedStyle(canvas);
		const border = style.getPropertyValue('--color-primary').trim() || '#00f0ff';
		const cross = style.getPropertyValue('--color-secondary').trim() || '#ff00ff';
		for (const block of blocks) {
			if (block.x < sweepX) continue;
			ctx!.fillStyle = marked ? '#ffffff' : block.cross ? cross : border;
			ctx!.fillRect(Math.round(block.x), Math.round(block.y), PIXEL, PIXEL);
		}
	}

	function collected() {
		blocks = [];
		draw();
		logAnimation.log('Window collected:', figure!.id || canvas.className);
	}

	function collect() {
		marked = true;
		draw();
		collectTimer = window.setTimeout(() => {
			const sweepStart = performance.now();
			const sweep = (now: number) => {
				sweepX = ((now - sweepStart) / SWEEP_DURATION) * canvas.clientWidth;
				draw();
				if (sweepX < canvas.clientWidth) frame = requestAnimationFrame(sweep);
				else collected();
			};
			frame = requestAnimationFrame(sweep);
		}, MARK_DURATION);
	}

	function tick(now: number) {
		const dt = Math.min(now - last, 48);
		last = now;
		const moving = step(dt, now - start);
		draw();
		if (moving) {
			frame = requestAnimationFrame(tick);
		} else {
			collectTimer = window.setTimeout(collect, COLLECT_DELAY);
		}
	}

	function shatter() {
		broken = true;
		if (prefersReducedMotion) {
			collected();
			return;
		}
		start = last = performance.now();
		frame = requestAnimationFrame(tick);
	}

	layout();
	draw();

	const resizeObserver = new ResizeObserver(() => {
		if (broken) return;
		layout();
		draw();
	});
	resizeObserver.observe(canvas);

	const intersectionObserver = new IntersectionObserver(
		(entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			intersectionObserver.disconnect();
			figure.classList.add('is-visible');
			breakTimer = window.setTimeout(shatter, prefersReducedMotion ? 0 : BREAK_DELAY);
		},
		{ threshold }
	);
	intersectionObserver.observe(figure);

	return {
		destroy() {
			intersectionObserver.disconnect();
			resizeObserver.disconnect();
			clearTimeout(breakTimer);
			clearTimeout(collectTimer);
			cancelAnimationFrame(frame);
		}
	};
}
