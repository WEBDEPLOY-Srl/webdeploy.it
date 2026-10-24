import type * as THREE_NS from 'three';

export interface TuxBreakoutScene {
	play(): void;
	pause(): void;
	resume(): void;
	showStill(): void;
	dispose(): void;
}

interface Options {
	onFinish?: () => void;
}

interface Debris {
	mesh: THREE_NS.Object3D;
	edges?: THREE_NS.LineSegments;
	home: THREE_NS.Vector3;
	homeRotation: THREE_NS.Euler;
	launch: THREE_NS.Vector3;
	launchSpin: THREE_NS.Vector3;
	velocity: THREE_NS.Vector3;
	spin: THREE_NS.Vector3;
	grounded: boolean;
	restY: number;
}

// Timeline, in seconds.
const RUN_END = 1.6;
const JUMP_END = 2.05;
const SHATTER_AT = 1.72;
const LAND_END = 2.35;
const TURN_START = 3.9;
const WALK_START = 4.3;
const END = 8.6;
const STILL_AT = 3.2;

const OPENING = { left: -1.1, right: 1.1, bottom: 0.3, top: 2.5 };
const MULLION_Y = 1.4;
const GRAVITY = -9.8;

const COLORS = {
	cyan: 0x00f0ff,
	magenta: 0xff00ff,
	wall: 0x0e1621,
	floor: 0x070d14,
	tuxBlack: 0x17181f,
	tuxWhite: 0xf2efe6,
	tuxOrange: 0xf5a623,
	mouth: 0x9a4306,
	blush: 0xff6fae,
	glass: 0x8fd3ff
};

function mulberry32(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
		return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
	};
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (v: number) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
const phase = (t: number, start: number, end: number) => clamp01((t - start) / (end - start));

export async function createTuxBreakoutScene(
	host: HTMLElement,
	{ onFinish }: Options = {}
): Promise<TuxBreakoutScene> {
	const THREE = await import('three');

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.15;
	host.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	scene.fog = new THREE.Fog(COLORS.floor, 9, 20);

	const camera = new THREE.PerspectiveCamera(38, 16 / 10, 0.1, 50);
	const cameraHome = new THREE.Vector3(0, 1.55, 7.4);
	const cameraTarget = new THREE.Vector3(0, 1.15, 0);
	camera.position.copy(cameraHome);
	camera.lookAt(cameraTarget);

	// Lights
	scene.add(new THREE.HemisphereLight(0x8fb8ff, 0x10070f, 1.1));
	const key = new THREE.DirectionalLight(0xfff1e0, 2.2);
	key.position.set(3, 5, 6);
	scene.add(key);
	const rim = new THREE.DirectionalLight(COLORS.cyan, 1.6);
	rim.position.set(-4, 3, -2);
	scene.add(rim);
	const interior = new THREE.PointLight(COLORS.magenta, 14, 9, 1.4);
	interior.position.set(0, 2.2, -3);
	scene.add(interior);
	const flash = new THREE.PointLight(COLORS.cyan, 0, 6, 1.5);
	flash.position.set(0, 1.4, 0.8);
	scene.add(flash);

	// Floor, wall and the room behind it
	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(40, 30),
		new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 0.85 })
	);
	floor.rotation.x = -Math.PI / 2;
	scene.add(floor);
	const grid = new THREE.GridHelper(40, 40, COLORS.cyan, COLORS.cyan);
	const gridMaterial = grid.material as THREE_NS.LineBasicMaterial;
	gridMaterial.transparent = true;
	gridMaterial.opacity = 0.12;
	grid.position.y = 0.002;
	scene.add(grid);

	const wallMaterial = new THREE.MeshStandardMaterial({ color: COLORS.wall, roughness: 0.9 });
	const wallDepth = 0.25;
	const addWall = (x0: number, x1: number, y0: number, y1: number) => {
		const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, wallDepth), wallMaterial);
		mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
		scene.add(mesh);
	};
	addWall(-12, OPENING.left, 0, 6);
	addWall(OPENING.right, 12, 0, 6);
	addWall(OPENING.left, OPENING.right, OPENING.top, 6);
	addWall(OPENING.left, OPENING.right, 0, OPENING.bottom);

	const backWall = new THREE.Mesh(
		new THREE.PlaneGeometry(14, 8),
		new THREE.MeshStandardMaterial({ color: 0x1a0c24, roughness: 1 })
	);
	backWall.position.set(0, 3, -7);
	scene.add(backWall);

	const neonMaterial = new THREE.MeshStandardMaterial({
		color: COLORS.cyan,
		emissive: COLORS.cyan,
		emissiveIntensity: 1.6
	});
	const frameBar = 0.07;
	const addFrame = (w: number, h: number, x: number, y: number) => {
		const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), neonMaterial);
		mesh.position.set(x, y, wallDepth / 2);
		scene.add(mesh);
	};
	const openingWidth = OPENING.right - OPENING.left;
	const openingHeight = OPENING.top - OPENING.bottom;
	const openingMidY = (OPENING.top + OPENING.bottom) / 2;
	addFrame(openingWidth + frameBar * 2, frameBar, 0, OPENING.top + frameBar / 2);
	addFrame(openingWidth + frameBar * 2, frameBar, 0, OPENING.bottom - frameBar / 2);
	addFrame(frameBar, openingHeight, OPENING.left - frameBar / 2, openingMidY);
	addFrame(frameBar, openingHeight, OPENING.right + frameBar / 2, openingMidY);

	// Glass shards and mullions, all of which fly when Tux hits the window
	const random = mulberry32(20261024);
	const range = (min: number, max: number) => min + random() * (max - min);
	const impact = new THREE.Vector2(0, 1.3);
	const debris: Debris[] = [];

	const addDebris = (mesh: THREE_NS.Object3D, restY: number, force: number, edges?: THREE_NS.LineSegments) => {
		const offset = new THREE.Vector2(mesh.position.x, mesh.position.y).sub(impact);
		const distance = offset.length();
		debris.push({
			mesh,
			edges,
			home: mesh.position.clone(),
			homeRotation: mesh.rotation.clone(),
			launch: new THREE.Vector3(
				offset.x * range(1.4, 3.2) * force,
				offset.y * range(1.2, 2.6) * force + range(0.6, 2.2),
				(range(2.2, 4.8) - distance * 0.9) * force + 0.6
			),
			launchSpin: new THREE.Vector3(range(-9, 9), range(-9, 9), range(-6, 6)).multiplyScalar(force),
			velocity: new THREE.Vector3(),
			spin: new THREE.Vector3(),
			grounded: false,
			restY
		});
		scene.add(mesh);
	};

	const glassMaterial = new THREE.MeshStandardMaterial({
		color: COLORS.glass,
		emissive: 0x0a2a44,
		transparent: true,
		opacity: 0.3,
		roughness: 0.05,
		metalness: 0.2,
		side: THREE.DoubleSide,
		depthWrite: false
	});
	const shardEdgeMaterial = new THREE.LineBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.55 });

	const panes = [
		[OPENING.left, 0, OPENING.bottom, MULLION_Y],
		[0, OPENING.right, OPENING.bottom, MULLION_Y],
		[OPENING.left, 0, MULLION_Y, OPENING.top],
		[0, OPENING.right, MULLION_Y, OPENING.top]
	];
	const cells = 3;
	for (const [x0, x1, y0, y1] of panes) {
		const points: THREE_NS.Vector2[][] = [];
		for (let i = 0; i <= cells; i++) {
			points[i] = [];
			for (let j = 0; j <= cells; j++) {
				const edge = i === 0 || j === 0 || i === cells || j === cells;
				const jitter = edge ? 0 : 0.3;
				points[i][j] = new THREE.Vector2(
					x0 + ((x1 - x0) * (i + range(-jitter, jitter))) / cells,
					y0 + ((y1 - y0) * (j + range(-jitter, jitter))) / cells
				);
			}
		}
		for (let i = 0; i < cells; i++) {
			for (let j = 0; j < cells; j++) {
				const a = points[i][j];
				const b = points[i + 1][j];
				const c = points[i + 1][j + 1];
				const d = points[i][j + 1];
				const triangles = random() > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
				for (const triangle of triangles) {
					const centroid = triangle
						.reduce((sum, p) => sum.add(p), new THREE.Vector2())
						.divideScalar(3);
					const geometry = new THREE.BufferGeometry();
					geometry.setAttribute(
						'position',
						new THREE.Float32BufferAttribute(
							triangle.flatMap((p) => [p.x - centroid.x, p.y - centroid.y, 0]),
							3
						)
					);
					geometry.computeVertexNormals();
					const shard = new THREE.Mesh(geometry, glassMaterial);
					shard.position.set(centroid.x, centroid.y, 0);
					const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), shardEdgeMaterial);
					shard.add(edges);
					addDebris(shard, 0.012, 1, edges);
				}
			}
		}
	}

	const mullionMaterial = new THREE.MeshStandardMaterial({
		color: 0x7fa6c4,
		emissive: COLORS.cyan,
		emissiveIntensity: 0.35,
		roughness: 0.5
	});
	const addMullion = (w: number, h: number, x: number, y: number) => {
		const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), mullionMaterial);
		mesh.position.set(x, y, 0);
		addDebris(mesh, 0.03, 0.55);
	};
	const halfWidth = openingWidth / 2;
	addMullion(0.05, MULLION_Y - OPENING.bottom, 0, (OPENING.bottom + MULLION_Y) / 2);
	addMullion(0.05, OPENING.top - MULLION_Y, 0, (MULLION_Y + OPENING.top) / 2);
	addMullion(halfWidth, 0.05, OPENING.left + halfWidth / 2, MULLION_Y);
	addMullion(halfWidth, 0.05, OPENING.right - halfWidth / 2, MULLION_Y);

	// Tux, built from primitives
	const black = new THREE.MeshStandardMaterial({ color: COLORS.tuxBlack, roughness: 0.4, metalness: 0.05 });
	const white = new THREE.MeshStandardMaterial({ color: COLORS.tuxWhite, roughness: 0.6 });
	const orange = new THREE.MeshStandardMaterial({ color: COLORS.tuxOrange, roughness: 0.35 });
	const pupilMaterial = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.2 });
	const mouthMaterial = new THREE.MeshStandardMaterial({ color: COLORS.mouth, roughness: 0.4 });
	const blushMaterial = new THREE.MeshStandardMaterial({
		color: COLORS.blush,
		emissive: COLORS.blush,
		emissiveIntensity: 0.4,
		transparent: true,
		opacity: 0
	});
	const sphere = new THREE.SphereGeometry(1, 32, 24);
	const blob = (
		material: THREE_NS.Material,
		radius: number,
		scale: [number, number, number],
		position: [number, number, number]
	) => {
		const mesh = new THREE.Mesh(sphere, material);
		mesh.scale.set(radius * scale[0], radius * scale[1], radius * scale[2]);
		mesh.position.set(...position);
		return mesh;
	};

	const tux = new THREE.Group();
	tux.scale.setScalar(0.9);
	const rig = new THREE.Group();
	tux.add(rig);
	rig.add(blob(black, 0.52, [1, 1.3, 0.92], [0, 0.72, 0]));
	rig.add(blob(white, 0.44, [0.92, 1.18, 0.6], [0, 0.66, 0.2]));

	const head = new THREE.Group();
	head.position.set(0, 1.12, 0);
	rig.add(head);
	head.add(blob(black, 0.38, [1, 0.95, 0.95], [0, 0.28, 0]));
	head.add(blob(white, 0.3, [1.05, 0.88, 1], [0, 0.21, 0.12]));
	const eyes: THREE_NS.Group[] = [];
	for (const side of [-1, 1]) {
		const eye = new THREE.Group();
		eye.position.set(side * 0.11, 0.36, 0.37);
		eye.add(blob(white, 0.085, [0.8, 1.15, 0.45], [0, 0, 0]));
		eye.add(blob(pupilMaterial, 0.04, [1, 1.2, 0.5], [-side * 0.008, -0.01, 0.035]));
		head.add(eye);
		eyes.push(eye);
		const blush = blob(blushMaterial, 0.045, [1.3, 0.8, 0.4], [side * 0.22, 0.2, 0.34]);
		head.add(blush);
	}
	head.add(blob(orange, 0.12, [1.35, 0.45, 1.2], [0, 0.21, 0.41]));
	const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 24, Math.PI), mouthMaterial);
	smile.position.set(0, 0.2, 0.45);
	smile.rotation.set(-0.35, 0, Math.PI);
	head.add(smile);

	const makeFlipper = (side: number) => {
		const pivot = new THREE.Group();
		pivot.position.set(side * 0.47, 1.0, 0);
		pivot.add(blob(black, 0.2, [0.32, 1.35, 0.7], [0, -0.27, 0]));
		rig.add(pivot);
		return pivot;
	};
	const flipperLeft = makeFlipper(-1);
	const flipperRight = makeFlipper(1);

	const makeFoot = (side: number) => {
		const foot = new THREE.Group();
		foot.add(blob(orange, 0.17, [1.25, 0.35, 1.75], [0, 0.06, 0.08]));
		tux.add(foot);
		return { foot, side };
	};
	const feet = [makeFoot(-1), makeFoot(1)];

	const shadowCanvas = document.createElement('canvas');
	shadowCanvas.width = shadowCanvas.height = 64;
	const shadowContext = shadowCanvas.getContext('2d');
	if (shadowContext) {
		const gradient = shadowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
		gradient.addColorStop(0, 'rgba(0,0,0,0.65)');
		gradient.addColorStop(1, 'rgba(0,0,0,0)');
		shadowContext.fillStyle = gradient;
		shadowContext.fillRect(0, 0, 64, 64);
	}
	const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
	const shadow = new THREE.Mesh(
		new THREE.PlaneGeometry(1.3, 1.1),
		new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
	);
	shadow.rotation.x = -Math.PI / 2;
	shadow.position.y = 0.006;
	scene.add(shadow);
	scene.add(tux);

	// Animation state
	let time = 0;
	let shattered = false;
	let frame = 0;
	let running = false;
	let finished = false;
	let lastTimestamp = 0;

	const walkCycle = (stepPhase: number, amount: number) => {
		for (const { foot, side } of feet) {
			const p = stepPhase + (side > 0 ? Math.PI : 0);
			foot.position.set(side * 0.2, Math.max(0, Math.cos(p)) * 0.07 * amount, Math.sin(p) * 0.17 * amount);
		}
		rig.rotation.z = Math.sin(stepPhase) * 0.11 * amount;
		rig.position.y = Math.abs(Math.cos(stepPhase)) * 0.04 * amount;
	};

	const setFlippers = (left: number, right: number) => {
		flipperLeft.rotation.z = -left;
		flipperRight.rotation.z = right;
	};

	const pose = (t: number) => {
		rig.scale.set(1, 1, 1);
		rig.rotation.set(0, 0, 0);
		rig.position.set(0, 0, 0);
		head.rotation.set(0, 0, 0);
		tux.rotation.set(0, 0, 0);
		eyes.forEach((eye) => (eye.scale.y = 1));
		let smileScale = 1;
		let blush = 0;

		if (t < RUN_END) {
			const u = t / RUN_END;
			tux.position.set(0, 0, -5 + 4.3 * u);
			walkCycle(t * 15, 1);
			rig.rotation.x = 0.12;
			const flap = Math.sin(t * 15) * 0.25;
			setFlippers(0.6 + flap, 0.6 - flap);
		} else if (t < JUMP_END) {
			const u = phase(t, RUN_END, JUMP_END);
			tux.position.set(0, Math.sin(Math.PI * u) * 0.8, -0.7 + 1.8 * u);
			walkCycle(0, 0);
			for (const { foot } of feet) foot.position.z = -0.08;
			rig.rotation.x = 0.25 - 0.35 * u;
			setFlippers(1.3, 1.3);
		} else if (t < LAND_END) {
			const u = phase(t, JUMP_END, LAND_END);
			const squash = Math.sin(Math.PI * u);
			tux.position.set(0, 0, 1.1);
			walkCycle(0, 0);
			rig.scale.set(1 + 0.08 * squash, 1 - 0.16 * squash, 1 + 0.08 * squash);
			setFlippers(1.3 - u, 1.3 - u);
		} else {
			// Standing, then turning and waddling off to the right, still smiling at the camera.
			const turn = easeInOut(phase(t, TURN_START, WALK_START));
			const walkTime = Math.max(0, t - WALK_START);
			const walking = clamp01(walkTime * 3);
			tux.position.set(walkTime * 1.95, 0, 1.1);
			tux.rotation.y = (turn * Math.PI) / 2;
			walkCycle(walkTime * 9, walking);
			head.rotation.y = -turn * 1.15;
			head.rotation.z = Math.sin(t * 2.2) * 0.08 * (1 - turn);

			smileScale = 1 + 0.3 * clamp01((t - LAND_END) * 3);
			blush = clamp01((t - LAND_END) * 2);

			const wave = phase(t, 2.6, 3.7);
			const waveLift = Math.sin(Math.PI * wave);
			const goodbye = Math.sin(Math.PI * phase(t, 5.2, 6.2));
			setFlippers(
				0.3 + goodbye * (1.9 + Math.sin(t * 16) * 0.3) + Math.sin(walkTime * 9) * 0.15 * walking,
				0.3 + waveLift * (1.9 + Math.sin(t * 16) * 0.35)
			);

			if (t > 3.05 && t < 3.17) eyes.forEach((eye) => (eye.scale.y = 0.12));
		}

		smile.scale.set(smileScale, smileScale, 1);
		blushMaterial.opacity = blush * 0.75;
		shadow.position.x = tux.position.x;
		shadow.position.z = tux.position.z;
		const shadowScale = 1 - Math.min(0.5, tux.position.y * 0.6);
		shadow.scale.set(shadowScale, shadowScale, 1);
	};

	const resetDebris = () => {
		shattered = false;
		for (const piece of debris) {
			piece.mesh.position.copy(piece.home);
			piece.mesh.rotation.copy(piece.homeRotation);
			piece.velocity.set(0, 0, 0);
			piece.spin.set(0, 0, 0);
			piece.grounded = false;
			if (piece.edges) piece.edges.visible = false;
		}
	};

	const shatter = () => {
		shattered = true;
		for (const piece of debris) {
			piece.velocity.copy(piece.launch);
			piece.spin.copy(piece.launchSpin);
			if (piece.edges) piece.edges.visible = true;
		}
	};

	const stepDebris = (dt: number) => {
		for (const piece of debris) {
			const { mesh, velocity, spin } = piece;
			velocity.y += GRAVITY * dt;
			mesh.position.addScaledVector(velocity, dt);
			if (piece.grounded) {
				// Settle flat on the floor.
				mesh.rotation.x += (-Math.PI / 2 - mesh.rotation.x) * Math.min(1, dt * 8);
				mesh.rotation.y += (0 - mesh.rotation.y) * Math.min(1, dt * 8);
			} else {
				mesh.rotation.x += spin.x * dt;
				mesh.rotation.y += spin.y * dt;
				mesh.rotation.z += spin.z * dt;
			}
			if (mesh.position.y < piece.restY) {
				mesh.position.y = piece.restY;
				velocity.y = Math.abs(velocity.y) > 0.6 ? -velocity.y * 0.25 : 0;
				velocity.x *= 0.55;
				velocity.z *= 0.55;
				spin.multiplyScalar(0.4);
				piece.grounded = true;
			}
		}
	};

	const step = (dt: number) => {
		time += dt;
		if (!shattered && time >= SHATTER_AT) shatter();
		if (shattered) stepDebris(dt);
		pose(time);

		const sinceImpact = time - SHATTER_AT;
		flash.intensity = sinceImpact >= 0 && sinceImpact < 0.5 ? 18 * (1 - sinceImpact / 0.5) : 0;
		camera.position.copy(cameraHome);
		if (sinceImpact >= 0 && sinceImpact < 0.35) {
			const amount = 0.06 * (1 - sinceImpact / 0.35);
			camera.position.x += Math.sin(time * 90) * amount;
			camera.position.y += Math.cos(time * 77) * amount;
		}
		camera.lookAt(cameraTarget);
	};

	const render = () => renderer.render(scene, camera);

	const loop = (timestamp: number) => {
		if (!running) return;
		const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 1 / 30) : 1 / 60;
		lastTimestamp = timestamp;
		step(dt);
		render();
		if (time >= END) {
			running = false;
			if (!finished) {
				finished = true;
				onFinish?.();
			}
			return;
		}
		frame = requestAnimationFrame(loop);
	};

	const start = () => {
		if (running || finished) return;
		running = true;
		lastTimestamp = 0;
		frame = requestAnimationFrame(loop);
	};

	const stop = () => {
		running = false;
		cancelAnimationFrame(frame);
	};

	const restart = () => {
		stop();
		time = 0;
		finished = false;
		resetDebris();
		pose(0);
	};

	const resize = () => {
		const { clientWidth, clientHeight } = host;
		if (!clientWidth || !clientHeight) return;
		renderer.setSize(clientWidth, clientHeight, false);
		camera.aspect = clientWidth / clientHeight;
		camera.updateProjectionMatrix();
		if (!running) render();
	};
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(host);

	resetDebris();
	pose(0);
	resize();

	return {
		play() {
			restart();
			start();
		},
		pause: stop,
		resume: start,
		showStill() {
			restart();
			const dt = 1 / 60;
			while (time < STILL_AT) step(dt);
			finished = true;
			render();
		},
		dispose() {
			stop();
			resizeObserver.disconnect();
			scene.traverse((object) => {
				const mesh = object as THREE_NS.Mesh;
				mesh.geometry?.dispose();
				const material = mesh.material;
				if (Array.isArray(material)) material.forEach((m) => m.dispose());
				else material?.dispose();
			});
			shadowTexture.dispose();
			renderer.dispose();
			renderer.domElement.remove();
		}
	};
}
