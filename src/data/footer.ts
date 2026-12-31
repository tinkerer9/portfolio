import { socials } from './socials';

export interface FooterLink {
    href: string;
    label: string;
    external?: boolean;
}

export const footerLinks: FooterLink[] = [
    { href: '/about', label: 'About' },
    { href: 'mailto:max@maxparisi.me', label: 'Contact' },
    ...socials.map((social) => ({ ...social, external: true })),
    { href: '/projects/rss.xml', label: 'Feed' },
    { href: '/sitemap.xml', label: 'Sitemap' },
];