import { defineHastPlugin } from "satteri";

export const externalLinks = defineHastPlugin({
    name: "external-links",
    element: {
        filter: [ "a" ],
        visit(node, ctx) {
            const href = node.properties.href;
            if (typeof href === "string" && href.startsWith("http")) {
                ctx.setProperty(node, "target", "_blank");
                ctx.setProperty(node, "rel", "noopener noreferrer");
            }
        },
    },
});

export const removeMarkdownlint = defineHastPlugin({
    name: "remove-markdownlint",
    comment(node, ctx) {
        if (node.value.trim().startsWith("markdownlint")) ctx.removeNode(node);
    },
    raw(node, ctx) {
        const trimmed = node.value.trim();
        if (trimmed.startsWith("<!--") && trimmed.endsWith("-->")) {
            const inner = trimmed.slice(4, -3).trim();
            if (inner.startsWith("markdownlint")) ctx.removeNode(node);
        }
    },
});