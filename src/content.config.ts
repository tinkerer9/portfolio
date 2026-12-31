import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
    projects: defineCollection({
        loader: glob({
            base: './src/content/projects',
            pattern: [ '**/*.md', '!**/_*/**', '!**/_*.md' ]
        }),
        schema: ({ image }) => z.object({
            title: z.string(),
            description: z.string(),
            date: z.coerce.date(),
            updated: z.coerce.date(),
            image: z.object({
                src: image(),
                alt: z.string().optional()
            }),
            link: z.object({
                href: z.string(),
                label: z.string()
            }).optional(),
            noindex: z.boolean().default(false),
            comments: z.boolean().default(true)
        })
    })
};
