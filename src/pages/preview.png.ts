import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
    try {
        const pageUrl = new URL("/", request.url);
        const cacheKey = new URL("/preview.png", pageUrl.origin);
        const cache = import.meta.env.DEV ? undefined : await caches.open("preview-image");
        const cachedImage = await cache?.match(cacheKey);
        if (cachedImage) return cachedImage;

        const scaleFactor = 0.75;

        const screenshot = await env.BROWSER.quickAction("screenshot", {
            url: pageUrl.href,
            viewport: {
                width: Math.round(1200 / scaleFactor),
                height: Math.round(630 / scaleFactor),
                deviceScaleFactor: scaleFactor
            },
            gotoOptions: { waitUntil: "load", timeout: 10000 },
            bestAttempt: true,
            rejectRequestPattern: [ "cloudflareinsights\\.com", "/cdn-cgi/rum" ],
            rejectResourceTypes: [ "ping" ]
        });
        if (!screenshot.ok) {
            const details = await screenshot.text();
            throw new Error(`Cloudflare Browser Rendering failed (${screenshot.status}): ${details}`);
        }

        const image = await screenshot.arrayBuffer();
        const bytes = new Uint8Array(image);
        const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
        const dimensions = new DataView(image);
        if (
            !pngSignature.every((byte, index) => bytes[index] === byte) ||
            dimensions.getUint32(16) !== 1200 ||
            dimensions.getUint32(20) !== 630
        ) throw new Error("Cloudflare Browser Rendering did not return a 1200x630 PNG.");

        const response = new Response(image, {
            headers: {
                "Content-Type": "image/png",
                "Cache-Control": import.meta.env.DEV
                    ? "no-store"
                    : "public, max-age=604800"
            }
        });
        await cache?.put(cacheKey, response.clone());
        console.log("New preview image generated and cached.")
        return response;
    } catch (error) {
        console.error("Failed to generate preview image:", error);
        return new Response("Failed to generate preview image.", { status: 500 });
    }
};
