(() => {
	'use strict';

	if (!window.customElements || window.customElements.get('wd-live-divider')) return;

	const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
	let helpId = 0;

	class WDLiveDivider extends HTMLElement {
		constructor() {
			super();
			this._position = 100;
			this._drag = null;
		}

		connectedCallback() {
			this._ensureGrip();
			this._bindListeners();
			this.render(window.wdStage?.position ?? 100);
		}

		disconnectedCallback() {
			this._listeners?.abort();
			this._listeners = null;
			this._clearDrag();
		}

		get position() {
			return this._position;
		}

		get dragging() {
			return this._drag?.mode === 'drag';
		}

		render(percent) {
			const requested = Number(percent);
			if (!Number.isFinite(requested)) return this._position;

			this._position = Math.round(clamp(requested, 0, 100) * 100) / 100;
			this.dataset.position = this._position === 100 ? 'day' : this._position === 0 ? 'night' : 'split';
			this.style.setProperty('--wd-divider-position', this._position + '%');
			this._grip?.setAttribute('aria-valuenow', String(this._position));
			this._grip?.setAttribute(
				'aria-valuetext',
				`Day ${Math.round(this._position)} percent, Night ${100 - Math.round(this._position)} percent`
			);
			return this._position;
		}

		_ensureGrip() {
			this._grip = this.querySelector('[data-wd-live-grip]');
			if (!this._grip) {
				const id = `wd-live-divider-help-${++helpId}`;
				this.insertAdjacentHTML(
					'beforeend',
					`<div class="wd-live-divider__grip" data-wd-live-grip role="slider" tabindex="0" aria-label="Day and night split" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" aria-valuetext="Day 100 percent, Night 0 percent" aria-describedby="${id}" title="Drag to compare day and night"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 7-5 5 5 5m6-10 5 5-5 5"/></svg></div><span class="wd-live-divider__help" id="${id}">Drag horizontally to compare. Use Left and Right Arrow to move 2 percent; hold Shift for 10 percent. Home shows Night, End shows Day. Escape cancels a drag.</span>`
				);
				this._grip = this.querySelector('[data-wd-live-grip]');
			}
		}

		_bindListeners() {
			if (this._listeners || !this._grip) return;
			this._listeners = new AbortController();
			const options = { signal: this._listeners.signal };
			this._grip.addEventListener('keydown', event => this._onKeyDown(event), options);
			this._grip.addEventListener('pointerdown', event => this._onPointerDown(event), options);
			this._grip.addEventListener('pointermove', event => this._onPointerMove(event), options);
			this._grip.addEventListener('pointerup', event => this._onPointerUp(event), options);
			this._grip.addEventListener('pointercancel', event => this._onPointerCancel(event), options);
			this._grip.addEventListener('lostpointercapture', event => this._onPointerCancel(event), options);
		}

		_onKeyDown(event) {
			if (event.key === 'Escape' && this._drag) {
				event.preventDefault();
				this._setPosition(this._drag.startPosition);
				this._clearDrag();
				return;
			}

			const step = event.shiftKey ? 10 : 2;
			let next;
			switch (event.key) {
				case 'ArrowLeft': next = this._position - step; break;
				case 'ArrowRight': next = this._position + step; break;
				case 'Home': next = 0; break;
				case 'End': next = 100; break;
				default: return;
			}

			event.preventDefault();
			this._setPosition(next);
		}

		_onPointerDown(event) {
			if (this._drag || event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;

			this._drag = {
				pointerId: event.pointerId,
				startX: event.clientX,
				startY: event.clientY,
				startPosition: this._position,
				mode: event.pointerType === 'touch' ? 'pending' : 'drag',
				moved: false
			};
			if (this._drag.mode === 'drag') this.setAttribute('data-dragging', 'true');
			this._grip.focus({ preventScroll: true });

			try {
				this._grip.setPointerCapture(event.pointerId);
			} catch {}
		}

		_onPointerMove(event) {
			const drag = this._drag;
			if (!drag || event.pointerId !== drag.pointerId) return;

			const dx = event.clientX - drag.startX;
			const dy = event.clientY - drag.startY;
			if (drag.mode === 'pending') {
				if (Math.abs(dy) >= 8 && Math.abs(dy) > Math.abs(dx) * 1.2) {
					drag.mode = 'scroll';
					return;
				}
				if (Math.abs(dx) < 5) return;
				drag.mode = 'drag';
				this.setAttribute('data-dragging', 'true');
			}
			if (drag.mode !== 'drag' || Math.abs(dx) < 4) return;

			drag.moved = true;
			this._setPosition(this._positionFromDrag(drag, event.clientX));
		}

		_onPointerUp(event) {
			const drag = this._drag;
			if (!drag || event.pointerId !== drag.pointerId) return;

			if (drag.mode === 'drag' && drag.moved) {
				this._setPosition(this._positionFromDrag(drag, event.clientX));
			} else if (drag.mode === 'pending' || drag.mode === 'drag') {
				if (this._position === 0 || this._position === 100) this._setPosition(50);
			}
			this._clearDrag();
		}

		_onPointerCancel(event) {
			const drag = this._drag;
			if (!drag || (event.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
			this._setPosition(drag.startPosition);
			this._clearDrag();
		}

		_positionFromDrag(drag, clientX) {
			const rect = this.getBoundingClientRect();
			const width = rect.width || window.innerWidth || 1;
			const x = clientX - rect.left;
			if (x <= 4) return 0;
			if (width - x <= 4) return 100;
			// Keep the initial grab offset, then meet the pointer as it leaves the edge tab.
			const grabOffset = width * drag.startPosition / 100 - (drag.startX - rect.left);
			const travel = Math.abs(clientX - drag.startX);
			return clamp((x + grabOffset * Math.max(0, 1 - travel / 56)) * 100 / width, 0, 100);
		}

		_setPosition(percent) {
			const value = clamp(Number(percent), 0, 100);
			const stage = window.wdStage;
			if (typeof stage?.setPosition === 'function') stage.setPosition(value);
			this.render(Number.isFinite(Number(stage?.position)) ? stage.position : value);
		}

		_clearDrag() {
			const drag = this._drag;
			this._drag = null;
			this.removeAttribute('data-dragging');
			if (!drag) return;
			try {
				if (this._grip?.hasPointerCapture(drag.pointerId)) this._grip.releasePointerCapture(drag.pointerId);
			} catch {}
		}
	}

	window.customElements.define('wd-live-divider', WDLiveDivider);
})();
