import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "portfolio",
		compatibilityDate: "2026-07-11",
		compatibilityFlags: [ "global_fetch_strictly_public" ],
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: { enabled: true },
		assets: {
			htmlHandling: "drop-trailing-slash",
			notFoundHandling: "404-page"
		},
		env: {
			ASSETS: bindings.assets(),
			BROWSER: bindings.browser(),
			SESSION: bindings.kv({ id: "9d808d3b1e3d43e9a7e3cdf381a83543" })
		}
	}
});
