import { socials } from '../data/socials';

interface SchemaImage {
    url: string;
    encodingFormat: string;
    caption?: string;
}

interface SchemaProps {
    title: string;
    description: string;
    site: string;
    pathname: string;
    image?: SchemaImage;
    personImage: string;
    is404?: boolean;
}

export function generateSchema({
    title,
    description,
    site,
    pathname,
    image,
    personImage,
    is404 = false
}: SchemaProps) {
    const base = site.replace(/\/$/, '');
    const url = new URL(pathname, base).href;

    const isProject = pathname.startsWith("/projects/") && pathname !== "/projects/";

    const personId = `${base}/#person`;
    const websiteId = `${base}/#website`;
    const imageId = `${url}#primaryimage`;

    const webPage = {
        "@type": "WebPage",
        "@id": url,
        url: url,
        name: title,
        description: description,
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
        ...(image ? { primaryImageOfPage: { "@id": imageId } } : {}),
        ...(isProject ? { mainEntity: { "@id": `${url}#project` } } : {})
    };

    const project = {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: title,
        description: description,
        url: url,
        author: { "@id": personId },
        ...(image ? { image: { "@id": imageId } } : {})
    };

    const imageObject = image && {
        "@type": "ImageObject",
        "@id": imageId,
        url: image.url,
        contentUrl: image.url,
        width: 1200,
        height: 630,
        encodingFormat: image.encodingFormat,
        ...(image.caption ? { caption: image.caption } : {})
    };

    const schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Person",
                "@id": personId,
                name: "Max Parisi",
                url: base,
                image: {
                    "@type": "ImageObject",
                    url: personImage,
                    width: 1200,
                    height: 1200
                },
                sameAs: socials.map(({ href }) => href)
            },
            {
                "@type": "WebSite",
                "@id": websiteId,
                url: base,
                name: "Max Parisi",
                alternateName: "Max Parisi",
                inLanguage: "en-US",
                publisher: { "@id": personId }
            },
            ...(!is404 ? [ webPage ] : []),
            ...(isProject && !is404 ? [ project ] : []),
            ...(imageObject ? [ imageObject ] : [])
        ]
    };

    return JSON.stringify(schema);
}
