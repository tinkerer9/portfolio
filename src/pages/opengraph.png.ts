import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
    const homepageUrl = new URL("/", request.url);
    let revision = "development";
    if (!import.meta.env.DEV) {
        const homepage = await env.ASSETS.fetch(new Request(homepageUrl));
        if (!homepage.ok) {
            throw new Error(`Could not load deployed homepage (${homepage.status}).`);
        }

        const homepageDigest = new Uint8Array(
            await crypto.subtle.digest("SHA-256", await homepage.arrayBuffer())
        );
        revision = Array.from(homepageDigest, (byte) =>
            byte.toString(16).padStart(2, "0")
        ).join("");
    }

    const cacheKey = new URL("/opengraph.png", request.url);
    cacheKey.searchParams.set("revision", revision);
    const cache = import.meta.env.DEV ? undefined : await caches.open("opengraph-image");
    const cachedImage = await cache?.match(cacheKey);
    if (cachedImage) {
        return cachedImage;
    }

    const screenshot = await env.BROWSER.quickAction("screenshot", {
        url: homepageUrl.href,
        viewport: { width: 1200, height: 630 },
        gotoOptions: { waitUntil: "networkidle2", timeout: 60000 }
    });
    if (!screenshot.ok) {
        const details = await screenshot.text();
        throw new Error(
            `Cloudflare Browser Rendering failed (${screenshot.status}): ${details}`
        );
    }

    const image = await screenshot.arrayBuffer();
    const bytes = new Uint8Array(image);
    const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
    const dimensions = new DataView(image);
    if (
        !pngSignature.every((byte, index) => bytes[index] === byte) ||
        dimensions.getUint32(16) !== 1200 ||
        dimensions.getUint32(20) !== 630
    ) {
        throw new Error("Cloudflare Browser Rendering did not return a 1200x630 PNG.");
    }

    const response = new Response(image, {
        headers: {
            "Content-Type": "image/png",
            "Cache-Control": import.meta.env.DEV
                ? "no-store"
                : "public, max-age=31536000, immutable"
        }
    });
    await cache?.put(cacheKey, response.clone());
    return response;
};
