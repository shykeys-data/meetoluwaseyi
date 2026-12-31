import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { render } from '../src/web/entry-server.tsx';
import { headFor, headHtml, sitemapXml } from '../src/server/seo.ts';
import { analyticsScripts } from '../src/server/render.ts';
import { ARTICLES, DOCS, SKILLS, docForPath } from '../src/server/content/docs.ts';
import { PROFILE, PROJECTS } from '../src/server/db/seed-data.ts';
import { markdown, safeHref } from '../src/web/lib/markdown.tsx';
import type { Doc, PageData } from '../src/shared/page.ts';
import type { PublicProject } from '../src/shared/schemas.ts';

const SITE = 'https://www.meetoluwaseyi.com';
const page = (doc: Doc, mode: 'playful' | 'serious' = 'serious') =>
  ({ route: doc.kind, path: doc.path, mode, intro: false, profile: PROFILE, projects: [], doc }) as PageData;

describe('skill pages and articles', () => {
  it('has four skill pages and eleven articles, with unique paths, short titles and descriptions', () => {
    expect(SKILLS).toHaveLength(4);
    expect(ARTICLES).toHaveLength(11);
    expect(new Set(DOCS.map((d) => d.path)).size).toBe(15);
    for (const d of DOCS) {
      expect(d.title.length, d.title).toBeLessThanOrEqual(62);
      expect(d.description.length, d.path).toBeLessThanOrEqual(160);
      expect(docForPath(d.path)).toBe(d);
      expect(d.body, d.path).not.toMatch(/—|weex|replaced (the|a) (group's )?paid/i); // house style: no em dashes; employer stays private
    }
    expect(ARTICLES.every((a) => a.path.startsWith('/writing/'))).toBe(true);
  });

  it('links every page to three other articles, and every article from at least three others', () => {
    const from = new Map<string, number>();
    for (const d of DOCS) {
      const next = d.readNext!.map((a) => a.path);
      expect(new Set(next).size, d.path).toBe(3);
      expect(next, d.path).not.toContain(d.path);
      const html = render(page(d));
      for (const p of next) {
        expect(html, d.path).toContain(`href="${p}"`);
        from.set(p, (from.get(p) ?? 0) + 1);
      }
    }
    for (const a of ARTICLES) expect(from.get(a.path) ?? 0, a.path).toBeGreaterThanOrEqual(3);
  });

  for (const d of DOCS)
    for (const mode of ['playful', 'serious'] as const)
      it(`renders ${d.path} (${mode}) with one h1, the full text and a way to get in touch`, () => {
        const html = render(page(d, mode));
        expect(html.match(/<h1/g)).toHaveLength(1);
        expect(html).toContain('Oluwaseyi Oshunwusi');
        expect(html).toContain(`href="${d.cta.href}"`);
        for (const r of d.related) expect(html).toContain(`href="${r.href}"`);
        if (d.faq) expect(html).toContain('Common questions');
      });

  it('gives skill pages Person, Service, FAQ and breadcrumb data, and articles BlogPosting', () => {
    const skill = headFor(page(SKILLS[0]!), SITE);
    const types = skill.jsonLd.map((j) => (j as { '@type': string })['@type']);
    expect(types).toEqual(['Person', 'Service', 'FAQPage', 'BreadcrumbList']);
    expect(skill.canonical).toBe(`${SITE}/full-stack-developer`);
    expect(skill.ogImage).toBe(`${SITE}/og/full-stack-developer.png`);
    const person = skill.jsonLd[0] as { jobTitle: string[]; address: { addressLocality: string } };
    expect(person.jobTitle).toContain('Data Analyst');
    expect(person.address.addressLocality).toBe('Lagos');

    const article = headFor(page(ARTICLES[3]!), SITE);
    const post = article.jsonLd[0] as Record<string, unknown>;
    expect(post['@type']).toBe('BlogPosting');
    expect(post.datePublished).toBe(ARTICLES[3]!.published);
    expect(headHtml(article, 'n')).toContain('<meta property="og:type" content="article">');
  });

  it('puts the full name and the developer role in the home title', () => {
    const home = headFor({ ...page(SKILLS[0]!), route: 'home', path: '/' }, SITE);
    expect(home.title).toMatch(/^Oluwaseyi Oshunwusi \| Full-Stack Engineer/);
    expect(home.title.length).toBeLessThanOrEqual(60);
    expect(home.description.length).toBeLessThanOrEqual(160);
  });

  it('describes the business for AI answers: one bio line, a ProfessionalService and the profiles', () => {
    const home = headFor({ ...page(SKILLS[0]!), route: 'home', path: '/' }, SITE);
    const types = home.jsonLd.map((n) => (n as { '@type': string })['@type']);
    expect(types).toEqual(['Person', 'ProfessionalService', 'WebSite']);
    const person = home.jsonLd[0] as { description: string; sameAs: string[] };
    expect(person.description).toMatch(/^Full-stack developer, .+ in Lagos, Nigeria\./);
    expect(person.description.length).toBeLessThanOrEqual(160);
    expect(person.sameAs).toContain('https://dev.to/oluwaseyi_oshunwusi_e168a');
    expect(person.sameAs).toContain('https://www.kaggle.com/oluwaseyioshunwusi');
    const svc = home.jsonLd[1] as {
      founder: { '@id': string };
      hasOfferCatalog: { itemListElement: unknown[] };
    };
    expect(svc.founder['@id']).toBe(`${SITE}/#person`);
    expect(svc.hasOfferCatalog.itemListElement).toHaveLength(4);
  });

  it('dates every sitemap entry', () => {
    const xml = sitemapXml(SITE, []);
    expect(xml.match(/<url>/g)!.length).toBe(6 + DOCS.length);
    expect(xml.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)!.length).toBe(6 + DOCS.length);
  });
});

describe('markdown', () => {
  it('renders the subset and refuses links that are not site paths or web addresses', () => {
    const html = renderToStaticMarkup(
      <>
        {markdown(
          '## Head\n\nA **bold** [site](/work) and [web](https://x.com) and [bad](javascript:alert(1)).\n\n- one\n- two\n\n| a | b |\n| --- | --- |\n| 1 | 2 |',
        )}
      </>,
    );
    expect(html).toContain('<h2>Head</h2>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<a href="/work">site</a>');
    expect(html).toContain('href="https://x.com" target="_blank" rel="noopener noreferrer"');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('<li>two</li>');
    expect(html).toContain('<th scope="col">a</th>');
  });
});

describe('safeHref', () => {
  it('allows site paths and https addresses only', () => {
    expect(safeHref('/writing/late-deliveries-and-repeat-customers')).toBeDefined();
    expect(safeHref('https://www.korrectcars.com')).toBeDefined();
    for (const bad of [
      '//evil.com',
      '/\\evil.com',
      'javascript:alert(1)',
      'http://x.com',
      'data:text/html,x',
      '/a"b',
    ])
      expect(safeHref(bad), bad).toBeUndefined();
  });
});

describe('analytics', () => {
  it('is off without an ID or with a malformed one', () => {
    expect(analyticsScripts(undefined, 'n')).toBe('');
    expect(analyticsScripts("G-1');alert(1)//", 'n')).toBe('');
  });
  it('starts with analytics cookies denied and carries the nonce', () => {
    const s = analyticsScripts('G-21SC6VB7ML', 'abc');
    expect(s).toContain("analytics_storage:c==='granted'?'granted':'denied'");
    expect(s).toContain("gtag/js?id=G-21SC6VB7ML';s.nonce='abc'");
    expect(s.match(/nonce="abc"/g)).toHaveLength(1);
  });
  it('loads the Google tag after the page is ready, not during the first paint', () => {
    const s = analyticsScripts('G-21SC6VB7ML', 'abc');
    expect(s).not.toContain('<script async src=');
    expect(s).toContain("addEventListener('load'");
    expect(s).toContain('setTimeout(load,4000)');
    expect(s).toContain("'pointerdown','keydown','scroll','touchstart'");
  });
});

describe('hub pages carry search words and structured data', () => {
  const hub = (route: 'work' | 'writing' | 'contact' | 'about', path: string) =>
    headFor({ ...page(SKILLS[0]!), route, path, doc: undefined }, SITE);
  it('gives Work, Writing, Contact and About keyword titles within 60 characters', () => {
    for (const [route, path, word] of [
      ['work', '/work', 'Projects'],
      ['writing', '/writing', 'Articles'],
      ['contact', '/contact', 'Hire'],
      ['about', '/about', 'About'],
    ] as const) {
      const h = hub(route, path);
      expect(h.title).toContain(word);
      expect(h.title).toContain('Oluwaseyi Oshunwusi');
      expect(h.title.length).toBeLessThanOrEqual(60);
      expect(h.description.length).toBeGreaterThanOrEqual(120);
      expect(h.description.length).toBeLessThanOrEqual(160);
    }
  });
  it('gives the Olist case study a search title and Privacy a full description', () => {
    const olist = PROJECTS.find((x) => x.slug === 'olist-ecommerce-bi') as unknown as PublicProject;
    const project = headFor(
      {
        ...page(SKILLS[0]!),
        route: 'project',
        path: '/work/olist-ecommerce-bi',
        doc: undefined,
        project: olist,
      },
      SITE,
    );
    expect(project.title).toBe('Olist E-commerce BI Dashboard: 99,441 Orders Analysed');
    const privacy = headFor(
      { ...page(SKILLS[0]!), route: 'privacy', path: '/privacy', doc: undefined },
      SITE,
    );
    expect(privacy.description.length).toBeGreaterThanOrEqual(120);
    expect(privacy.description.length).toBeLessThanOrEqual(160);
  });
  it('lists the articles on Writing and marks Contact as a ContactPage', () => {
    const w = hub('writing', '/writing').jsonLd[0] as {
      '@type': string;
      mainEntity: { itemListElement: unknown[] };
    };
    expect(w['@type']).toBe('CollectionPage');
    expect(w.mainEntity.itemListElement.length).toBeGreaterThanOrEqual(4);
    expect((hub('contact', '/contact').jsonLd[0] as { '@type': string })['@type']).toBe('ContactPage');
  });
});
