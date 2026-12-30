const manifest = {
    name: "Max Parisi",
    short_name: "Max Parisi",
    description: "Portfolio of developer, student, and creator Max Parisi.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#7611a6",
    background_color: "#ffffff",
    icons: [
        {
            src: "/apple-touch-icon.png",
            sizes: "180x180",
            type: "image/png",
            purpose: "maskable"
        },
        {
            src: "/web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable"
        },
        {
            src: "/web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
        }
    ]
}

export async function GET() {
    return new Response(JSON.stringify(manifest));
};