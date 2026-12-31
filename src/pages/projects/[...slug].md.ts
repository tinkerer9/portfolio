import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { type CollectionEntry, getCollection } from 'astro:content';

type Project = CollectionEntry<'projects'>;

const images = import.meta.glob<ImageMetadata>(
    '../../assets/**/*.{jpg,jpeg,png,webp}',
    { eager: true, import: 'default' }
);

export async function getStaticPaths() {
    const projects = await getCollection('projects');

    return projects.map((project: Project) => ({
        params: { slug: project.id },
        props: { project }
    }));
}

export async function GET({ props, url }: { props: { project: Project }; url: URL }) {
    const { project } = props;

    if (!project.body) {
        return new Response('Project has no Markdown body.', { status: 500 });
    }

    const site = url.origin;

    let body = project.body;
    const links = [...body.matchAll(/(!?)\[([^\]]*)\]\(([^)\s]+)([^)]*)\)/g)];

    for (const [link, bang, text, href, rest] of links) {
        const image = bang && images[href];
        const imageUrl = image
            ? (await getImage({ src: image })).src
            : new URL(href, site).href;

        body = body.replace(link, `${bang}[${text}](${new URL(imageUrl, site).href}${rest})`);
    }

    body = body
        // remove comments:
        .replace(/^\s*<!--[\s\S]*?-->\s*\n?/gm, '')
        // keep newline spacing clean:
        .replace(/\n{3,}/g, '\n\n');

    const coverUrl = (await getImage({ src: project.data.image.src })).src;
    const markdown = `\
# ${project.data.title}

${project.data.description}

![${project.data.image.alt ?? ''}](${new URL(coverUrl, site).href})

${body}
`;

    return new Response(markdown);
}