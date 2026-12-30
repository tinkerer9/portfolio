// @ts-check
import { defineConfig } from 'astro/config';
import { fontProviders } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from "@astrojs/markdown-satteri";
import { externalLinks, removeMarkdownlint } from "./src/plugins/hastPlugins";

export default defineConfig({
    vite: { plugins: [ tailwindcss() ] },
    fonts: [
        {
            name: "Public Sans",
            cssVariable: "--font-public-sans",
            provider: fontProviders.google(),
            weights: [ 400, 700 ],
            styles: [ "normal", "italic" ],
            subsets: [ "latin" ],
            fallbacks: [ "sans-serif" ]
        },
        {
            name: "Rubik",
            cssVariable: "--font-rubik",
            provider: fontProviders.google(),
            weights: [ 500, 600 ],
            styles: [ "normal" ],
            subsets: [ "latin" ],
            fallbacks: [ "sans-serif" ]
        }
    ],
    adapter: cloudflare(),
    site: 'https://maxparisi.me',
    trailingSlash: 'never',
    prefetch: { prefetchAll: true },
    markdown: {
        processor: satteri({
            hastPlugins: [ externalLinks, removeMarkdownlint ]
        })
    }
});