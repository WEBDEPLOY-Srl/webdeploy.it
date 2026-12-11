import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { nightPreviewPlugin } from './night-preview.ts';

export default defineConfig({
	resolve: { alias: { $lib: fileURLToPath(new URL('./src/lib', import.meta.url)) } },
	plugins: [
		process.env.INWD_PUBLIC !== '1' && nightPreviewPlugin(),
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter({ pages: 'build', assets: 'build', strict: true }),
			paths: { relative: false },
			version: { pollInterval: 0 }
		}),
		tailwindcss()
	],
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: { groups: [{ name: 'workshop-three-core', test: /\/three\/build\/three\.core\.js$/ }] }
			}
		}
	}
});
