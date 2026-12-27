import type { Doc, PageData } from '../shared/page.ts';
import { ARTICLES, DOCS, SKILLS } from './content/docs.ts';
import type { Profile, PublicProject } from '../shared/schemas.ts';

export interface Head {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  jsonLd: object[];
}

/** Search titles for project pages, where the project name alone says too little. */
const PROJECT_TITLES: Record<string, string> = {
  'olist-ecommerce-bi': 'Olist E-commerce BI Dashboard: 99,441 Orders Analysed',
};

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );

/** JSON inside <script> must not be able to close the tag or start a comment. */
export const safeJson = (v: unknown) =>
  JSON.stringify(v)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

/** Last content change, for the sitemap. Bump it when the pages' copy changes. */
export const CONTENT_UPDATED = '2026-12-18';

/** Dev.to profile, where the articles are republished with the site as the original. */
const DEVTO = 'https://dev.to/oluwaseyi_oshunwusi_e168a';
const KAGGLE = 'https://www.kaggle.com/oluwaseyioshunwusi';

const ROLES = ['Full-Stack Software Engineer', 'Web3 Ecosystem & Community Lead', 'Data Analyst'];

/** One Person node, referenced by @id from every other node, so search engines tie the pages to one name. */
function person(p: Profile, site: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site}/#person`,
    name: p.name,
    alternateName: 'shykeys-data',
    givenName: 'Oluwaseyi',
    familyName: 'Oshunwusi',
    url: site,
    image: site + p.photo.id,
    jobTitle: ROLES,
    description: p.headline,
    address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
    knowsAbout: [
      'Full-stack web development',
      'React',
      'Node.js',
      'TypeScript',
      'Express',
      'MySQL',
      'Playwright',
      'Docker',
      'Web3 community management',
      'Crypto business development',
      'Data analysis',
      'Python',
      'SQL',
      'Power BI',
    ],
    knowsLanguage: p.languages.map((l) => l.name),
    sameAs: [p.links.linkedin, p.links.github, p.links.x, p.links.telegram, DEVTO, KAGGLE],
  };
}

/** The business side of the same person: what search engines and AI answers show for "developer in Lagos" queries. */
function professionalService(p: Profile, site: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${site}/#service`,
    name: `${p.name}, web development and data analysis`,
    description:
      'Websites and web apps built and fixed with React, Node.js, Express and MySQL; data analysis and dashboards; Web3 community and business development.',
    url: site,
    image: site + p.photo.id,
    email: p.links.email,
    founder: ref(site),
    address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
    areaServed: [
      { '@type': 'Country', name: 'Nigeria' },
      { '@type': 'Place', name: 'Worldwide (remote)' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: SKILLS.map((d) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: d.name, url: site + d.path },
      })),
    },
    sameAs: [p.links.linkedin, p.links.github, p.links.x],
  };
}

const ref = (site: string) => ({ '@id': `${site}/#person` });

function service(d: Doc, site: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: d.name,
    serviceType: d.name,
    description: d.description,
    url: site + d.path,
    provider: ref(site),
    areaServed: [
      { '@type': 'Country', name: 'Nigeria' },
      { '@type': 'Place', name: 'Africa' },
      { '@type': 'Place', name: 'Worldwide (remote)' },
    ],
  };
}

function faqPage(d: Doc) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (d.faq ?? []).map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function blogPosting(d: Doc, site: string, image: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: d.h1,
    description: d.description,
    url: site + d.path,
    mainEntityOfPage: site + d.path,
    image,
    datePublished: d.published,
    dateModified: d.updated,
    inLanguage: 'en',
    author: { ...ref(site), '@type': 'Person', name: 'Oluwaseyi Oshunwusi', url: `${site}/about` },
    publisher: ref(site),
  };
}

/** "Title | Oluwaseyi" when it fits in a search result, else the title alone. */
const withName = (t: string) => (t.length <= 50 ? `${t} | Oluwaseyi` : t);

/** A hub page (Work, Writing) and the items it lists, so search engines see what the page collects. */
function collectionPage(site: string, path: string, name: string, items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: site + path,
    author: ref(site),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: it.url,
      })),
    },
  };
}

function crumbs(site: string, items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: site + path,
    })),
  };
}

function creativeWork(pr: PublicProject, p: Profile, site: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: pr.title,
    description: pr.summary,
    url: `${site}/work/${pr.slug}`,
    author: { '@type': 'Person', name: p.name, url: site },
    keywords: pr.stack.join(', '),
    ...(pr.links.repo ? { codeRepository: pr.links.repo } : {}),
  };
}

export function headFor(page: PageData, site: string): Head {
  const p = page.profile;
  const base = {
    canonical: site + (page.path === '/' ? '/' : page.path),
    ogImage: `${site}/og/default.png`,
    jsonLd: [] as object[],
  };
  switch (page.route) {
    case 'home':
      return {
        ...base,
        canonical: site + '/',
        title: `${p.name} | Full-Stack Engineer, Web3 & Data`,
        description:
          'Full-stack engineer (React, Node.js, TypeScript), Web3 growth lead and data analyst in Lagos. Built Korrect Cars; grew crypto communities to 45,000+ members.',
        jsonLd: [
          person(p, site),
          professionalService(p, site),
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${site}/#website`,
            name: p.name,
            url: site,
            publisher: ref(site),
          },
        ],
      };
    case 'work':
      return {
        ...base,
        title: `Projects: Korrect Cars, Olist BI, Web3 | ${p.name}`,
        description:
          'Projects by Oluwaseyi Oshunwusi: the Korrect Cars marketplace (Node.js, React, MySQL), Olist e-commerce BI in Python, and crypto communities grown to 45,000+.',
        jsonLd: [
          collectionPage(
            site,
            '/work',
            `Projects by ${p.name}`,
            page.projects.map((pr) => ({
              name: pr.title,
              url: pr.caseStudy ? `${site}/work/${pr.slug}` : (pr.links.live ?? `${site}/work`),
            })),
          ),
          crumbs(site, [
            ['Home', '/'],
            ['Work', '/work'],
          ]),
        ],
      };
    case 'project': {
      const pr = page.project;
      if (!pr) break;
      return {
        ...base,
        title: PROJECT_TITLES[pr.slug] ?? `${pr.title} · ${p.name}`,
        description: pr.summary.slice(0, 160),
        jsonLd: [
          creativeWork(pr, p, site),
          crumbs(site, [
            ['Home', '/'],
            ['Work', '/work'],
            [pr.title, `/work/${pr.slug}`],
          ]),
        ],
      };
    }
    case 'about':
      return {
        ...base,
        title: `About ${p.name}: Engineer, Web3 Lead, Analyst`,
        description: `Twelve years on the web: ${p.headline}`.slice(0, 160),
        jsonLd: [
          person(p, site),
          crumbs(site, [
            ['Home', '/'],
            ['About', '/about'],
          ]),
        ],
      };
    case 'writing':
      return {
        ...base,
        title: `Articles: React, Data & Crypto Growth | ${p.name}`,
        description:
          'Articles on full-stack development, crypto communities, business development in Nigeria and data analysis, plus the Olist BI series built in public.',
        jsonLd: [
          collectionPage(
            site,
            '/writing',
            `Articles by ${p.name}`,
            ARTICLES.map((a) => ({
              name: a.title,
              url: site + a.path,
            })),
          ),
          crumbs(site, [
            ['Home', '/'],
            ['Writing', '/writing'],
          ]),
        ],
      };
    case 'contact':
      return {
        ...base,
        title: `Hire ${p.name}: Web Dev, Data & Web3 Projects`,
        description:
          'Hire a full-stack engineer, data analyst or Web3 growth lead in Lagos. Tell me about your project or role and I reply within 5 working days.',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: `Contact ${p.name}`,
            url: `${site}/contact`,
            about: ref(site),
          },
          crumbs(site, [
            ['Home', '/'],
            ['Contact', '/contact'],
          ]),
        ],
      };
    case 'thanks':
      return {
        ...base,
        title: `Message sent · ${p.name}`,
        description: 'Thanks for your message.',
        noindex: true,
        jsonLd: [],
      };
    case 'privacy':
      return {
        ...base,
        title: `Privacy Policy · ${p.name}`,
        description:
          'What meetoluwaseyi.com keeps when you send a message: no stored IP, no ad cookies, messages deleted after 24 months. Follows the Nigeria Data Protection Act.',
        jsonLd: [],
      };
    case 'skill':
    case 'article': {
      const d = page.doc;
      if (!d) break;
      const image = `${site}/og/${d.slug}.png`;
      const trail: [string, string][] =
        d.kind === 'article'
          ? [
              ['Home', '/'],
              ['Writing', '/writing'],
              [d.name, d.path],
            ]
          : [
              ['Home', '/'],
              [d.name, d.path],
            ];
      return {
        ...base,
        title: withName(d.title),
        description: d.description,
        ogImage: image,
        ogType: d.kind === 'article' ? 'article' : 'website',
        jsonLd:
          d.kind === 'article'
            ? [blogPosting(d, site, image), crumbs(site, trail)]
            : [person(p, site), service(d, site), faqPage(d), crumbs(site, trail)],
      };
    }
    default:
      break;
  }
  return {
    ...base,
    title: `${page.route === 'error' ? 'Something went wrong' : 'Page not found'} · ${p.name}`,
    description:
      page.route === 'error'
        ? 'The page hit an error. Please try again in a minute.'
        : 'That page doesn’t exist.',
    noindex: true,
    jsonLd: [],
  };
}

export function headHtml(h: Head, nonce: string): string {
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    `<link rel="canonical" href="${esc(h.canonical)}">`,
    h.noindex ? '<meta name="robots" content="noindex">' : '',
    `<meta property="og:type" content="${h.ogType ?? 'website'}">`,
    `<meta property="og:site_name" content="Oluwaseyi Oshunwusi">`,
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${esc(h.canonical)}">`,
    `<meta property="og:image" content="${esc(h.ogImage)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:site" content="@shykeys101">`,
    ...h.jsonLd.map((j) => `<script type="application/ld+json" nonce="${nonce}">${safeJson(j)}</script>`),
  ]
    .filter(Boolean)
    .join('\n');
}

/** Every public page with its last-changed date: the sitemap and IndexNow both use this list. */
export function sitemapEntries(projects: PublicProject[]): [string, string][] {
  return [
    ...['/', '/work', '/about', '/writing', '/contact', '/privacy'].map((p): [string, string] => [
      p,
      CONTENT_UPDATED,
    ]),
    ...DOCS.map((d): [string, string] => [d.path, d.updated]),
    ...projects.filter((p) => p.caseStudy).map((p): [string, string] => [`/work/${p.slug}`, CONTENT_UPDATED]),
  ];
}

export function sitemapXml(site: string, projects: PublicProject[]): string {
  const urls = sitemapEntries(projects)
    .map(([p, d]) => `  <url><loc>${esc(site + p)}</loc><lastmod>${d}</lastmod></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** The admin path is left out on purpose: listing it would publish it. Admin pages send noindex instead. */
export function robotsTxt(site: string, allow: boolean): string {
  if (!allow) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`;
}

/** Plain-language summary so AI assistants describe Oluwaseyi accurately (llmstxt.org format). */
export function llmsTxt(site: string, p: Profile, projects: PublicProject[]): string {
  const lines = [
    `# ${p.name}`,
    '',
    `> ${p.name} is a full-stack developer, Web3 community manager, Web3 business developer and data analyst based in Lagos, Nigeria. ${p.headline}`,
    '',
    p.bio,
    '',
    '## Roles',
    ...p.experience.slice(0, 4).map((e) => `- ${e.role}, ${e.org} (${e.when})`),
    '',
    '## Projects',
    ...projects.map((pr) => `- [${pr.title}](${site}/work/${pr.slug}): ${pr.summary}`),
    '',
    '## What I do',
    ...SKILLS.map((d) => `- [${d.name}](${site}${d.path}): ${d.description}`),
    '',
    '## Articles',
    ...DOCS.filter((d) => d.kind === 'article').map((d) => `- [${d.h1}](${site}${d.path}): ${d.description}`),
    '',
    '## Hire or contact',
    '- Open to remote full-stack roles and freelance projects. Replies within 5 working days.',
    `- [Download CV (PDF)](${site}/cv)`,
    `- [Contact form](${site}/contact) or ${p.links.email}`,
    '',
    '## Pages',
    `- [Work](${site}/work)`,
    `- [About](${site}/about)`,
    `- [Writing](${site}/writing)`,
    `- [Contact](${site}/contact)`,
    '',
    '## Elsewhere',
    `- LinkedIn: ${p.links.linkedin}`,
    `- GitHub: ${p.links.github}`,
    `- X: ${p.links.x}`,
    `- Telegram: ${p.links.telegram}`,
    `- Dev.to: ${DEVTO}`,
    `- Kaggle: ${KAGGLE}`,
    '',
  ];
  return lines.join('\n');
}
