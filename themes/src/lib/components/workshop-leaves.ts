import * as THREE from 'three';

const LOOP_SECONDS = 10;
const LEAVES = 12;

export type WorkshopScene = {
	resize(width: number, height: number): void;
	render(ms: number): void;
	dispose(): void;
};

export function createWorkshopScene(
	canvas: HTMLCanvasElement,
	image: HTMLImageElement,
): WorkshopScene | null {
	if (image.naturalWidth <= 0 || image.naturalHeight <= 0) return null;

	let context: WebGL2RenderingContext | null = null;
	let renderer: THREE.WebGLRenderer | null = null;
	let disposed = false;
	const resources: Array<{ dispose(): void }> = [];

	const track = <T extends { dispose(): void }>(resource: T): T => {
		resources.push(resource);
		return resource;
	};

	const dispose = (): void => {
		if (disposed) return;
		disposed = true;
		for (let i = resources.length - 1; i >= 0; i--) {
			try {
				resources[i].dispose();
			} catch {
				// Continue releasing the remaining GPU resources.
			}
		}
		resources.length = 0;
	};

	try {
		context = canvas.getContext('webgl2', { antialias: true, alpha: false });
		if (!context) return null;

		const activeRenderer = track(
			new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false }),
		);
		renderer = activeRenderer;
		activeRenderer.setClearColor(0xffffff, 1);
		activeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

		const scene = new THREE.Scene();

		const texture = track(new THREE.Texture(image));
		texture.colorSpace = THREE.SRGBColorSpace;
		texture.minFilter = THREE.LinearFilter;
		texture.generateMipmaps = false;
		texture.needsUpdate = true;
		const textureImage = texture.image as HTMLImageElement;
		const imageAspect = textureImage.naturalWidth / textureImage.naturalHeight;
		const camera = new THREE.OrthographicCamera(-imageAspect / 2, imageAspect / 2, 0.5, -0.5, -1, 1);

		const imageGeometry = track(new THREE.PlaneGeometry(imageAspect, 1));
		const imageMaterial = track(new THREE.MeshBasicMaterial({ map: texture }));
		scene.add(new THREE.Mesh(imageGeometry, imageMaterial));

		// Loose leaves carried across the room by the wind. Each crosses a whole
		// number of times per loop, so the last frame equals the first.
		const position = new Float32Array(LEAVES * 3);
		const seed = new Float32Array(LEAVES * 4);
		let s = 1337;
		const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
		for (let i = 0; i < LEAVES; i++) {
			position.set([0, 0.38 - rand() * 0.6, 0.02], i * 3);
			// offset along the path, wobble phase, crossings per loop, size
			seed.set([rand(), rand() * Math.PI * 2, 1, 0.7 + rand() * 0.6], i * 4);
		}
		const leafGeometry = track(new THREE.BufferGeometry());
		leafGeometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
		leafGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
		const leafMaterial = track(
			new THREE.ShaderMaterial({
				transparent: true,
				depthTest: false,
				uniforms: { uPhase: { value: 0 }, uPixelsPerUnit: { value: 1 } },
				vertexShader: /* glsl */ `
    attribute vec4 aSeed;
    uniform float uPhase;
    uniform float uPixelsPerUnit;
    varying float vAlpha;
    varying float vSpin;
    varying float vTint;
    void main() {
      float u = fract(uPhase / 6.28318530718 * aSeed.z + aSeed.x);
      vec3 q = position;
      q.x = -0.80 + u * 1.60;
      q.y += sin(uPhase * 2.0 + aSeed.y) * 0.035 + sin(uPhase * 3.0 + aSeed.y * 3.0) * 0.010 - u * 0.12;
      vAlpha = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.85, u) * 0.85;
      vSpin = uPhase * 2.0 + aSeed.y;
      vTint = fract(aSeed.x * 7.0);
      gl_PointSize = aSeed.w * 0.026 * uPixelsPerUnit;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);
    }`,
				fragmentShader: /* glsl */ `
    precision highp float;
    varying float vAlpha;
    varying float vSpin;
    varying float vTint;
    void main() {
      vec2 c = (gl_PointCoord - 0.5) * 2.0;
      float cs = cos(vSpin), sn = sin(vSpin);
      vec2 q = vec2(cs * c.x - sn * c.y, sn * c.x + cs * c.y);
      // Tumble: squash across the leaf's short axis
      q.y /= 0.25 + 0.75 * abs(cos(vSpin * 1.5));
      float body = 0.42 * (1.0 - q.x * q.x) - abs(q.y);
      float a = smoothstep(0.0, 0.10, body) * step(abs(q.x), 1.0);
      vec3 col = mix(vec3(0.74, 0.80, 0.36), vec3(0.50, 0.66, 0.30), vTint);
      col *= 0.88 + 0.12 * smoothstep(0.0, 0.06, abs(q.y)); // midrib
      gl_FragColor = vec4(col, a * vAlpha);
    }`,
			}),
		);
		scene.add(new THREE.Points(leafGeometry, leafMaterial));

		return {
			resize(width: number, height: number): void {
				if (disposed || width <= 0 || height <= 0) return;

				// Draw only the contained artwork; CSS aligns the canvas and image together.
				const artWidth = Math.min(width, height * imageAspect);
				activeRenderer.setSize(artWidth, artWidth / imageAspect, false);
				// The backing buffer floors fractional pixels; match its viewport exactly.
				const ratio = activeRenderer.getPixelRatio();
				activeRenderer.setViewport(0, 0, canvas.width / ratio, canvas.height / ratio);
				leafMaterial.uniforms.uPixelsPerUnit.value = canvas.height;
			},
			render(ms: number): void {
				if (disposed) return;

				const t = ((ms / 1000) % LOOP_SECONDS) / LOOP_SECONDS;
				leafMaterial.uniforms.uPhase.value = t * Math.PI * 2;
				activeRenderer.render(scene, camera);
			},
			dispose,
		};
	} catch {
		dispose();
		if (renderer === null && context) {
			try {
				context.getExtension('WEBGL_lose_context')?.loseContext();
			} catch {
				// Context release is best effort when renderer construction failed.
			}
		}
		return null;
	}
}
