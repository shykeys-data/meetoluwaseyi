/**
 * The four skill pages and the four articles. Written in a small Markdown subset (see web/lib/markdown.tsx):
 * ## and ### headings, paragraphs, - and 1. lists, | tables |, **bold** and [links](/path).
 * Server-only: a page gets its own doc in the page data. Approved copy from the "skill pages and articles" doc. Every number comes from the CV or the case study.
 */
import type { Doc } from '../../shared/page.ts';

/** The Korrect Cars case study goes live on 8 Dec 2026. */
const CASE_DATE = '2026-12-08';
/** Growth Without Reach, second edition, goes live on 8 Dec 2026. */
const GWR_DATE = '2026-12-08';
/** Case study 2 (testing) goes live on 10 Dec 2026. */
const TEST_DATE = '2026-12-10';
/** Community KPIs article goes live on 17 Dec 2026. */
const KPI_DATE = '2026-12-17';
/** Korrect Jobs case study goes live with the site launch, 18 Dec 2026. */
const KJOBS_DATE = '2026-12-18';
/** The guide to slow mobile sites for business owners. */
const SPEED_DATE = '2027-01-01';
/** Building the Telegram moderation bot in Python and Node.js. */
const BOT_DATE = '2027-01-01';
const DATE = '2026-11-25';
const OLIST = 'https://olist-bi-shykeys.streamlit.app';
const OLIST_CODE = 'https://github.com/shykeys-data/olist-ecommerce-bi';

export const SKILLS: Doc[] = [
  {
    kind: 'skill',
    slug: 'full-stack-developer',
    path: '/full-stack-developer',
    name: 'Full-stack web development',
    title: 'Full-Stack Developer in Lagos, Nigeria (MERN)',
    description:
      'I build websites and web apps with React, Node.js, Express and MySQL. Remote or freelance, from Lagos. See live projects and send me your brief.',
    eyebrow: 'Full-stack developer',
    h1: 'Full-stack web developer in Lagos, building for clients anywhere',
    published: DATE,
    updated: DATE,
    body: `I'm Oluwaseyi Oshunwusi, a full-stack developer in Lagos, Nigeria. I build and fix websites and web apps for businesses with React, Node.js, Express and MySQL, and I've been shipping for the web since 2014. You get one person who handles the design build, the server, the database and the launch, and who explains each step in plain words.

My current work is live and public: Korrect Cars, a car marketplace for Lagos buyers, and this site, which you can read the code for on [GitHub](https://github.com/shykeys-data/meetoluwaseyi). I'm open to remote full-stack roles and freelance projects. [Download my CV](/cv)

## What I build

**Business websites that load fast and rank.** Server-rendered pages, so Google and AI search read every word on the first visit. This site scores 97 for mobile performance on Google PageSpeed Insights.

**Web apps with accounts, payments and dashboards.** React on the front, Node.js and Express on the back, MySQL underneath. Korrect Cars handles car listings, Pay Small Small instalment plans from 6 to 48 months, and car-for-car swaps.

**Admin panels you can run yourself.** A private dashboard where you edit pages, publish projects and read messages without calling a developer. Mine has two-factor sign-in and locks itself after five wrong attempts.

**Fixes and rescues.** A slow site, a broken form, a site Google can't see. I find the cause, fix it and show you what changed.

**Bots and automations.** I wrote the requirements for a Telegram moderation bot and built it in Python, then in Node.js. It removes spam and fake accounts with no subscription, and I run it as my own tool. [How I built it](/writing/how-to-build-a-telegram-moderation-bot) · [Code](https://github.com/shykeys-data/korrectbot)

## Work you can check

- **Korrect Cars** ([korrectcars.com](https://www.korrectcars.com)). A car marketplace for Lagos: inspected cars, Pay Small Small over 6 to 48 months, and car-for-car swaps. I wrote the code in Node.js, React and MySQL; Uwem designed the UI/UX.
- **meetoluwaseyi.com.** Server-rendered React with an Express API and MySQL on shared hosting, a two-factor admin, automatic tests on every change, and automatic rollback if a release fails. [Read how I built it](/writing/server-rendered-react-on-shared-hosting)
- **RateDesk.** A bureau de change rate-comparison and booking platform for Nigerians, with clearly labelled indicative rates. In development.
- **Earlier client work.** Company websites and online stores for Lantern Books, Blessing Computers, Technocrat NG and Amaget Online Store, where I also ran Google Ads, SEO and A/B tests on landing pages.

## How we work together

1. **You send the brief.** What the site must do, who it's for, examples you like, and your deadline.
2. **I send a plan and a quote.** Pages, features, timeline and cost, in writing, within 5 working days.
3. **You see a staging site.** A private preview address where you click through the real site before anyone else can.
4. **We launch.** I set up the domain, SSL, search indexing and analytics, then hand over the admin and a short guide.
5. **I stay reachable.** Fixes after launch, plus updates when you need them.

## Tools I use

React, TypeScript, Node.js, Express, MySQL, MongoDB, Vite, Playwright for browser tests, GitHub Actions for automatic testing and deployment, Cloudflare, DirectAdmin and cPanel hosting, WordPress, Google Analytics and Google Search Console.`,
    faq: [
      [
        'Do you work with clients outside Nigeria?',
        'Yes. I work remotely from Lagos (UTC+1) and overlap with UK and European working hours, plus the US East Coast morning.',
      ],
      [
        'What does a website cost?',
        "It depends on the pages and features. Send the brief and I'll reply with a written quote before any work starts.",
      ],
      [
        'Can I update the site myself?',
        "Yes. Each site comes with an admin panel for your pages, projects and messages, so you don't need a developer for everyday changes.",
      ],
      [
        'Will Google find my site?',
        'I build every page so search engines read the full text on the first visit, then set up Google Search Console and submit your sitemap at launch.',
      ],
      [
        'Do you only build in the MERN stack?',
        "It's my main stack. I also work in WordPress when a client needs it, and in Python for bots and data work.",
      ],
      [
        'Can you fix a site someone else built?',
        "Yes. I'll review it first and tell you what's wrong before quoting the fix.",
      ],
    ],
    cta: {
      title: 'Have a site or app in mind?',
      body: "Tell me what it needs to do and I'll send a plan and a quote within 5 working days.",
      href: '/contact',
      label: 'Send me your brief',
    },
    related: [
      { href: '/web3-community-manager', label: 'Web3 community management' },
      { href: '/data-analyst', label: 'Data analysis and dashboards' },
    ],
  },
  {
    kind: 'skill',
    slug: 'web3-community-manager',
    path: '/web3-community-manager',
    name: 'Web3 community management',
    title: 'Web3 Community Manager for Crypto Projects',
    description:
      "I grew a global crypto exchange's African community from zero to 25,000+ in under a year and turned 7,000+ members into active traders.",
    eyebrow: 'Web3 community manager',
    h1: 'Web3 community manager for crypto exchanges and projects in Africa',
    published: DATE,
    updated: DATE,
    body: `I'm Oluwaseyi Oshunwusi, a Web3 community manager based in Lagos. At a global crypto exchange I grew the African community from zero to more than 25,000 members in under 12 months, and turned over 7,000 of them into active futures traders through live trading classes. Before that I built Gate.io's Nigeria and Africa community to 20,000+ members.

I trade spot and futures myself, so I talk to your users as a fellow trader, in English, Yoruba or Hausa.

## What I do

**Community growth from zero.** I build the channels, the posting rhythm and the first 1,000 members, then grow from there with campaigns, KOLs and referrals.

**Trading education that converts.** Live classes from futures basics to risk management. At Gate.io, monthly classes turned an estimated 2,000 to 3,000 members into active traders; at my current exchange, live lectures turned 7,000+.

**Daily engagement and moderation.** A 7AM market brief every morning, weekly games (quiz polls, Last Commenter, Predict-to-Win), fast replies, and user issues escalated to support before they turn into complaints. I also built [my own Telegram moderation bot](/writing/how-to-build-a-telegram-moderation-bot) that catches spam and fake accounts, and I run it as a personal tool.

**AMAs and X Spaces.** I've hosted 30+ X Spaces for Gate.io, drawing 1,000+ live listeners on international sessions and 200 to 400 on Africa-focused ones.

**Events and campus programmes.** I organised Gate.io's first local meetup in Nigeria in 2022 and set up campus affiliate programmes with two Nigerian universities, LASU and Yabatech.

## Results

| Community | Period | Result |
| --- | --- | --- |
| Global crypto exchange (current role) | Dec 2024 to now | 0 to 25,000+ members in under 12 months; 7,000+ turned futures traders |
| Gate.io Nigeria/Africa | Nov 2021 to Mar 2024 | 20,000+ members; helped launch Gate.io P2P for Nigerian and African users; first Nigeria meetup (2022) |

[Read how I grew a crypto community to 25,000+](/writing/growing-a-crypto-community-in-africa)

## How we work together

1. **Audit.** I join your channels and review your numbers: members, active users, message volume, conversion to trading or sign-ups.
2. **Plan.** A 90-day plan: channel structure, daily and weekly programmes, campaigns, KOLs and the metrics we track.
3. **Run.** I run the community myself or train your moderators, with a weekly report on growth and activity.
4. **Review.** Every month we look at what moved the numbers and change what didn't.

## Tools and platforms

Telegram, X (Twitter) and X Spaces, Discord, TweetDeck, Instagram, Facebook, TikTok, email newsletters, Telegram bots written in Python and Node.js, and Google Analytics.`,
    faq: [
      [
        'Which markets do you know best?',
        "Nigeria and the wider African crypto market, where I've run communities since 2021. I speak English, Yoruba and conversational Hausa.",
      ],
      [
        'Do you only work with exchanges?',
        'Exchanges are where my results come from, but the same playbook works for wallets, DeFi projects and token launches that need real, active users.',
      ],
      [
        'How do you measure a community?',
        'By what members do, not by member count: daily active members, AMA attendance, and how many members start trading or using the product.',
      ],
      [
        'How do you handle scams and fake accounts?',
        'Clear rules, active moderation every day and a moderation bot that catches spam and fake accounts.',
      ],
      [
        'Can you train our team?',
        'Yes. I can run your community while training your moderators, then hand it over with a written playbook.',
      ],
    ],
    cta: {
      title: 'Building a crypto community in Africa?',
      body: 'Tell me where you are today and where you want to be. I reply within 5 working days.',
      href: '/contact',
      label: 'Talk to me about your community',
    },
    related: [{ href: '/web3-business-development', label: 'Web3 business development' }],
  },
  {
    kind: 'skill',
    slug: 'web3-business-development',
    path: '/web3-business-development',
    name: 'Web3 business development',
    title: 'Web3 & Crypto Business Development, Africa',
    description:
      'Partnerships, KOL deals, payments partners and market entry for crypto projects in Nigeria and Africa. BD experience at Gate.io and a global exchange.',
    eyebrow: 'Web3 business development',
    h1: 'Web3 business development for crypto projects entering Africa',
    published: DATE,
    updated: DATE,
    body: `I'm Oluwaseyi Oshunwusi, a Web3 business developer in Lagos. I help crypto exchanges and projects enter Nigeria and the wider African market: the partners, the payment rails, the creators and the first communities that turn a launch into users.

At Gate.io I helped launch P2P trading for Nigerian and African users. At a global crypto exchange I sourced and onboarded the licensed Nigerian payments provider it uses today, and I run its KOL partnerships.

## What I do

**Market entry for Nigeria and Africa.** What to launch first, which rails users expect, how local competitors win users, and which communities and creators to reach before you spend on ads.

**Payments and on-ramp partners.** I find and onboard licensed local partners so users can deposit and withdraw in naira. I did this for a global exchange in Nigeria, from first call to live integration.

**KOL and creator partnerships.** I pick creators who move trader sign-ups, not only impressions, and agree terms you can measure.

**Campus and community partnerships.** At Gate.io I set up campus affiliate programmes with LASU and Yabatech, bringing student crypto communities onto the platform.

**Launch events and AMAs.** Gate.io's first local meetup in Nigeria (2022), 30+ X Spaces, and AMAs on Telegram that put a human voice behind the brand.

## Results

- **Gate.io P2P in Nigeria and Africa.** Helped launch P2P trading for the region, one of the exchange's biggest moves into Africa.
- **A live payments partner for a global exchange in Nigeria.** Sourced a licensed Nigerian payments provider and took it from introduction to live use.
- **Campus programmes.** Affiliate programmes with two Nigerian universities, LASU and Yabatech.
- **Communities that back the deals.** 25,000+ members at my current exchange and 20,000+ at Gate.io Nigeria/Africa, so partners reach real, active users.

## How we work together

1. **Brief.** You tell me your product, your target countries and what a good first year looks like.
2. **Map.** I map the partners, payment providers, creators and communities that matter for that market, with a shortlist.
3. **Outreach and deals.** I make the introductions, run the calls and bring back terms for you to approve.
4. **Launch and report.** I support the launch on the ground and report sign-ups, volume and partner performance.

## Tools and channels

Telegram, X and X Spaces, LinkedIn, email outreach, partner calls, campus networks, and CRM tracking in spreadsheets or the tool your team uses.`,
    faq: [
      [
        'Why Nigeria first?',
        "Nigeria has one of the world's most active crypto user bases, and users there expect P2P trading and local payment rails from day one.",
      ],
      [
        'Can you help with payments in naira?',
        "Yes. I've sourced and onboarded a licensed Nigerian payments provider for an exchange, so I know the questions to ask and the documents partners need.",
      ],
      [
        'Do you work outside Nigeria?',
        'Yes. My communities reach users across Africa, and I work remotely with teams anywhere.',
      ],
      [
        'Do you handle regulation and licensing?',
        "I work with licensed partners and point you to local counsel. I don't give legal advice.",
      ],
      [
        'How do you price BD work?',
        "By scope: a market-entry plan, a set of introductions, or ongoing BD. Tell me what you need and I'll propose terms.",
      ],
    ],
    cta: {
      title: 'Planning a launch in Nigeria or Africa?',
      body: "Tell me what you're launching and where. I reply within 5 working days.",
      href: '/contact',
      label: 'Start a conversation',
    },
    related: [{ href: '/web3-community-manager', label: 'Web3 community management' }],
  },
  {
    kind: 'skill',
    slug: 'data-analyst',
    path: '/data-analyst',
    name: 'Data analysis and BI dashboards',
    title: 'Data Analyst in Lagos: Python, SQL & BI Dashboards',
    description:
      'Python, SQL and Power BI dashboards that answer one business question at a time. See my 99,441-order e-commerce case study and send me your data question.',
    eyebrow: 'Data analyst',
    h1: 'Data analyst turning business data into decisions you can act on',
    published: DATE,
    updated: GWR_DATE,
    body: `I'm Oluwaseyi Oshunwusi, a data analyst in Lagos working in Python, SQL, Power BI and Streamlit. I start with the question your business needs answered, clean the data until the numbers hold, and finish with a dashboard and a short list of recommendations.

My main case study analyses 99,441 real e-commerce orders, and I test my own findings before I publish them: two of mine didn't survive. [Read the case study](/work/olist-ecommerce-bi)

## What I do

**Dashboards people use.** Interactive dashboards in Power BI or Streamlit, filtered by month, region and category, where every number matches the analysis behind it.

**Customer and sales analysis.** Retention cohorts, RFM segments (recency, frequency, monetary value) and repeat-purchase rates that show which customers come back and why the others leave.

**Cleaning and joining messy data.** Several tables in different shapes, turned into one dataset you can trust. The Olist project started as nine separate tables.

**Testing findings before you act on them.** Hypothesis tests and checks against my own conclusions, so you don't act on a pattern that isn't real.

**Market and economic research.** Public datasets such as World Bank open data, turned into a readable series or report.

## Results

- **Olist E-commerce BI.** 99,441 Brazilian e-commerce orders over four weeks. Late deliveries pulled review scores from 4.3 stars to under 2, and only 2.2% of customers ever ordered again. Outputs: Python notebooks, a live Streamlit dashboard, a four-page Power BI executive report and four recommendations. [Case study](/work/olist-ecommerce-bi) · [Live dashboard](${OLIST}) · [Code on GitHub](${OLIST_CODE})
- **Growth Without Reach.** Five African economies from 2020 to 2024 on World Bank open data. In the second edition I re-checked every number against the source and published the nine corrections. [Read the analysis](/writing/growth-without-reach)
- **IBM Data Analyst capstone.** The 2024 Stack Overflow developer survey, 65,437 respondents: JavaScript leads job postings and PostgreSQL keeps growing. [Code on GitHub](https://github.com/shykeys-data/ibm-data-analyst-capstone)

## How we work together

1. **The question.** You tell me the decision you need to make. I turn it into two or three questions the data can answer.
2. **The data.** You share exports or access. I check what's missing or broken before I promise anything.
3. **The analysis.** I clean, analyse and test the findings, with my code kept so you can rerun it.
4. **The handover.** A dashboard, a one-page summary and a short call to walk through the recommendations.

## Tools

Python (pandas, NumPy, SciPy, Plotly), SQL, Power BI, Streamlit, Jupyter and Google Colab, Excel and Google Sheets, IBM Cognos, Google Analytics, and GitHub for version control.`,
    faq: [
      [
        'What data do you need from me?',
        'Exports from your sales, CRM, shop or analytics tools, as CSV or Excel, or read-only access to your database.',
      ],
      [
        'Do you sign an NDA?',
        'Yes. Your data stays private and I delete my copy when the project ends, unless you ask me to keep it.',
      ],
      [
        'Power BI or Streamlit?',
        'Power BI if your team already uses Microsoft 365; Streamlit when you want a free web link anyone can open.',
      ],
      [
        'Can you set up a dashboard that updates itself?',
        'Yes, when your data source allows a live connection or a scheduled export.',
      ],
      [
        'How long does an analysis take?',
        'A focused question on clean data takes days; the Olist project took four weeks from raw tables to executive report.',
      ],
    ],
    cta: {
      title: "Sitting on data you don't use?",
      body: 'Send me the question you want answered. I reply within 5 working days.',
      href: '/contact',
      label: 'Send me your data question',
    },
    related: [{ href: '/full-stack-developer', label: 'Full-stack web development' }],
  },
];

export const ARTICLES: Doc[] = [
  {
    kind: 'article',
    slug: 'rebuilding-korrect-cars-wordpress-to-node',
    path: '/writing/rebuilding-korrect-cars-wordpress-to-node',
    name: 'Rebuilding Korrect Cars: WordPress to Node.js',
    title: 'Rebuilding a Car Marketplace: WordPress to Node.js and React',
    description:
      'Case study: how I rebuilt korrectcars.com, a Lagos car marketplace, from WordPress into Node.js, Express 5, React and MySQL, with 96 API tests on every push.',
    eyebrow: 'Case study · Full-stack development',
    h1: 'Rebuilding Korrect Cars: from WordPress to Node.js, React and MySQL',
    published: CASE_DATE,
    updated: CASE_DATE,
    body: `Korrect Cars is a car marketplace for Lagos. Buyers pay cash, spread the cost with **Pay Small Small** instalments through credit partners, or swap their car with another owner. Korrect Cars and verified partner dealers list on the same site. I rebuilt it from WordPress into a custom Node.js, Express, React and MySQL app, and I run it in production at [korrectcars.com](https://www.korrectcars.com). Uwem designed the UI and UX; I wrote the code.

This is what the business needed, the decisions that shaped the build, and how every release gets tested before buyers see it.

## What the business needed

- **Three ways to buy on one listing:** cash, Pay Small Small (a 40% minimum deposit, then 6 to 24 months for used cars and up to 48 months for newer cars) and Korrect Swap, owner to owner, with Korrect Cars in the middle.
- **Partner dealers with their own accounts,** each with owner, manager and lister roles, who must never see or edit another dealer's cars.
- **One live listing per car,** so two sellers can't advertise the same vehicle.
- **Pages Google and AI assistants can read,** with real prices and specs, on phones with slow data.
- **A staff console** for cars, leads, seller checks and reported listings, behind a private address and two-step sign-in.

## The stack

| Layer | What I used |
| --- | --- |
| Pages | React 18, rendered to full HTML on the server first |
| Server | Node.js and Express 5 |
| Database | MySQL in production, Node's built-in SQLite in tests |
| Checks | Zod on every API body, TypeScript checking over the server code |
| Tests | 96 API tests, Playwright on a phone and a desktop screen, a Docker start-up test |
| Hosting | DirectAdmin Node.js app behind Cloudflare |

The cars, blog posts and pages came across from the old WordPress site, so nothing published before the rebuild was lost.

## Five decisions that shaped the build

1. **Seller data stays apart in one place.** Seller routes take the dealer account from the signed-in session, never from the request, and every query carries that account. One test signs in as a dealer and tries to read, edit and sell another dealer's car; each attempt has to return "not found".
2. **One live listing per VIN.** A unique register sits under every listing. A second seller who tries to list a car that is already live gets a clear refusal.
3. **One Pay Small Small formula.** The browser and the server share one rule, so car cards, car pages, search results and the AI summary file always show the same monthly figure, the total paid and the extra over the cash price.
4. **Small database pools.** The host allows 8 connections per database user and can run several copies of the app. Each copy keeps 2 connections, retries "too many connections" twice, and closes cleanly on restart.
5. **Type checks without a rewrite.** TypeScript checks the existing JavaScript on every push, so the live code stayed as it was while CI started catching type mistakes.

## How every release is tested

Every push runs TypeScript, 96 API tests, Playwright browser tests on a phone and a desktop screen, and a test that starts the app in Docker. The API tests run on SQLite, so they need no database server and finish in seconds. A change then goes to a private staging copy, and the live database is backed up before each update.

## Built for search and AI search

Every public page arrives as complete HTML with its own title, description and canonical link. Car pages carry \`Car\` structured data with price, year and engine; dealers carry \`AutoDealer\`; guides carry \`BlogPosting\`. An \`llms.txt\` file gives AI assistants a plain summary of the stock and the Pay Small Small rule, and IndexNow tells search engines about new and changed cars.

For speed, the site serves its own fonts, loads analytics after the first view and sends right-sized WebP car photos.

## What I'd tell a business thinking of leaving WordPress

WordPress is fine for a brochure site. Once you need accounts, roles, payments logic or rules like "one listing per car", a custom app gives you control and tests you can trust. Ask your developer three things: can Google read every page without JavaScript, what stops one customer seeing another's data, and what runs before each release goes live?

[Visit korrectcars.com](https://www.korrectcars.com) · [Code on GitHub](https://github.com/shykeys-data/korrectcars-app)`,
    cta: {
      title: 'Moving off WordPress, or building a marketplace?',
      body: "Tell me what it needs to do and I'll send a plan and a quote within 5 working days.",
      href: '/contact',
      label: 'Send me your brief',
    },
    related: [{ href: '/full-stack-developer', label: 'See my full-stack work' }],
  },
  {
    kind: 'article',
    slug: 'server-rendered-react-on-shared-hosting',
    path: '/writing/server-rendered-react-on-shared-hosting',
    name: 'Server-rendered React on shared hosting',
    title: 'Server-Rendered React on Shared Hosting: How I Built My Site',
    description:
      'How I built meetoluwaseyi.com with React, Express and MySQL on DirectAdmin shared hosting: server rendering, safe deploys, 2FA and a 97 PageSpeed score.',
    eyebrow: 'Full-stack development',
    h1: 'Server-rendered React on shared hosting: how I built meetoluwaseyi.com',
    published: DATE,
    updated: DATE,
    body: `You don't need an expensive cloud setup to run a fast, secure React site. I built meetoluwaseyi.com with React, Node.js, Express and MySQL on a DirectAdmin shared hosting plan, the kind many Nigerian businesses already pay for. It scores 97 for mobile performance on Google PageSpeed Insights, and every release goes through automatic tests before it reaches visitors.

This is how it works, and what broke along the way.

## Why server rendering matters

A standard React app sends the browser an empty page and builds the content with JavaScript. Visitors on slow phones wait, and Google and AI search tools may index a blank page. On my site, the Express server renders every page to full HTML first. Google, ChatGPT and Perplexity read the headings and text on the first request, and the browser then attaches React so the animations and the playful/serious switch work.

## The stack

| Layer | What I used | Why |
| --- | --- | --- |
| Pages | React 19, rendered on the server | Full text for search engines; fast first paint |
| Build | Vite | Small bundles, split per page |
| Server | Node.js 20 and Express 5 | Runs on the host's Node.js app manager |
| Database | MySQL | Included with the hosting plan |
| Validation | Zod | One set of rules shared by the browser and the server |
| Tests | Vitest and Playwright | Code tests plus real browser tests on every change |

## Deploying without SSH

My host gives me a control panel, not a terminal. So GitHub does the building. When I merge a change, GitHub Actions runs the tests, builds the site and publishes the finished files to a release branch. Every five minutes, a scheduled job on the server checks for a new version, installs it, restarts the app and calls a health-check address. If the health check fails, the script puts the previous version back on its own.

New work goes to a password-protected staging site first. The live site only updates when I publish a tagged release.

## Security for a one-person site

The admin page has two-factor sign-in with an authenticator app, and the account locks after five wrong attempts. Forms are rate-limited, every admin change needs a CSRF token, and the browser is only allowed to run scripts the server signed for that page. GitHub's CodeQL scanner checks the code on every change. It caught a real bug: an address starting with two slashes could redirect a visitor to another website. I fixed it, added a test, and the scanner now stays quiet.

## The bug that cost 22 performance points

The first Google PageSpeed test on mobile gave the homepage 75. The layout shift score was 1.0, where Google wants under 0.1. The cause: the main stylesheet loaded at the end of the page. On a slow phone, the browser painted before the styles arrived, a hidden full-screen block showed for a moment, and the whole page jumped. Moving the stylesheet into the page head took the shift to 0.008 and the score to 97. If you run a business and want to test your own site, I wrote [a guide to slow mobile websites](/writing/why-is-my-website-slow-on-mobile).

## What I'd tell a business owner

Cheap hosting can run a modern site if the build happens elsewhere and the server only runs the finished app. Ask your developer three questions: can Google read my pages without JavaScript, what happens if a release breaks, and who can sign in to my admin?`,
    cta: {
      title: 'Want a site built this way?',
      body: "Tell me what it needs to do and I'll send a plan and a quote within 5 working days.",
      href: '/contact',
      label: 'Send me your brief',
    },
    related: [{ href: '/full-stack-developer', label: 'See my full-stack work' }],
  },
  {
    kind: 'article',
    slug: 'growing-a-crypto-community-in-africa',
    path: '/writing/growing-a-crypto-community-in-africa',
    name: 'How I grew a crypto community to 25,000+',
    title: 'How I Grew a Crypto Community From Zero to 25,000+',
    description:
      "How a crypto exchange's African community grew from zero to 25,000+ members in under a year, and how live classes turned 7,000+ members into traders.",
    eyebrow: 'Community management',
    h1: 'How I grew a crypto community in Africa from zero to 25,000+ members',
    published: DATE,
    updated: DATE,
    body: `In December 2024, the exchange community I now manage had zero members. In under 12 months it passed 25,000, and more than 7,000 of those members became active futures traders. No single campaign did that. A daily rhythm did, one that gave people a reason to open the chat every morning and a reason to trade once they understood how.

Here is the playbook, with the parts you can copy.

## 1. Give the community a morning habit

The group chat opens every day with a 7AM market brief: what moved overnight, what to watch, and one idea to discuss. It takes ten minutes to write. It gives members a reason to check in before work, and it gives quiet members something easy to reply to.

## 2. Teach first, sell never

Most new members in Nigeria join a crypto group curious but unsure. Weekly live trading classes take them from futures basics to risk management, in plain English, with time for questions. People who understand leverage and stop-losses trade with more confidence. I ran the same model at Gate.io, where monthly classes turned an estimated 2,000 to 3,000 members into active traders. At my current exchange, the classes turned more than 7,000.

## 3. Make the chat fun on purpose

Every week the group runs games: quiz polls on market basics, Last Commenter, and Predict-to-Win, where members call a price move. Games bring back members who stopped reading, and the quiz questions double as lessons.

## 4. Pick creators who bring traders

KOL and influencer partnerships drove a large share of new members. I choose creators whose audiences sign up and trade, and I judge them on sign-ups, not impressions.

## 5. Put a human voice in front of the brand

AMAs on X Spaces and Telegram let members ask a real person about listings, fees and problems. At Gate.io I hosted more than 30 X Spaces, with over 1,000 live listeners on international sessions and 200 to 400 on Africa-focused ones. People trust a voice they've heard answer questions live.

## 6. Protect the room

A growing crypto group attracts scammers, fake admins and spam bots. I set clear rules, moderate every day and escalate user problems to support before they turn into public complaints. I also built [my own Telegram moderation bot](/writing/how-to-build-a-telegram-moderation-bot) that catches spam and fake accounts, and I run it as a personal tool.

## What I'd do first in a new community

1. Set the daily rhythm before chasing members: a morning brief and a fixed weekly class.
2. Write clear rules and set up moderation on day one.
3. Bring in the first members through two or three creators your target users already follow.
4. Track active members and conversions every week, not the member count alone.`,
    cta: {
      title: 'Building a crypto community in Africa?',
      body: 'Tell me where you are today and where you want to be.',
      href: '/contact',
      label: 'Talk to me about your community',
    },
    related: [{ href: '/web3-community-manager', label: 'See how I work as a Web3 community manager' }],
  },
  {
    kind: 'article',
    slug: 'launching-a-crypto-exchange-in-nigeria',
    path: '/writing/launching-a-crypto-exchange-in-nigeria',
    name: 'Taking a crypto exchange into Nigeria',
    title: 'Launching a Crypto Exchange in Nigeria: 5 BD Lessons',
    description:
      "Five business development lessons from Gate.io's P2P launch and a global exchange's Nigerian payments partner: naira rails, campus deals, meetups and KOLs.",
    eyebrow: 'Business development',
    h1: 'Launching a crypto exchange in Nigeria: five business development lessons',
    published: DATE,
    updated: DATE,
    body: `Nigerian crypto users decide fast whether a new exchange is worth their money. They check three things: can I deposit and withdraw in naira, do people I trust use it, and is there a real person I can ask when something goes wrong. Over four years at Gate.io and my current exchange, most of my business development work came down to answering those three questions before the launch, not after.

## 1. Naira rails come before marketing

At Gate.io I helped launch P2P trading for Nigerian and African users, because P2P is how many people here move between naira and crypto. At my current exchange I sourced and onboarded a licensed Nigerian payments provider that the exchange uses today. In both cases, users stayed away until they could move money in and out easily, and marketing spent before that was wasted.

When you talk to payment partners, ask early about licensing, settlement times, limits per user, and the documents they need from you. Those answers decide your launch date.

## 2. Students are early adopters, so meet them on campus

Gate.io's campus affiliate programmes with LASU and Yabatech brought student crypto communities onto the platform. Students learn fast, talk to each other constantly and bring friends. A campus ambassador with a referral link and a monthly target reached more real users than a bigger budget spent on ads.

## 3. A meetup builds more trust than a month of posts

In 2022 I organised Gate.io's first local meetup in Nigeria. Members who had only seen a logo met the team, asked hard questions face to face, and went home to tell their own groups. Online communities in Nigeria run on personal trust, and one good event feeds months of word of mouth.

## 4. Choose KOLs by sign-ups, not followers

Crypto creators with big follower counts don't always bring traders. I pick creators whose audiences already trade, agree tracked links or codes, and renew only the ones who deliver sign-ups.

## 5. Put a person in front of the brand

Live AMAs and X Spaces let users hear someone answer questions about fees, listings and withdrawals. At Gate.io I hosted more than 30 X Spaces, reaching over 1,000 live listeners on international sessions. In Nigeria, a familiar voice who speaks English, Yoruba or Hausa closes a gap that no banner can.

## A launch checklist for Nigeria

1. Confirm your naira deposit and withdrawal route with a licensed partner.
2. Line up two or three creators and one campus programme before launch day.
3. Open the community channels and run education from week one.
4. Plan one in-person event within the first three months.
5. Track sign-ups, first deposits and active traders by source every week.`,
    cta: {
      title: 'Planning a launch in Nigeria or Africa?',
      body: "Tell me what you're launching and where.",
      href: '/contact',
      label: 'Start a conversation',
    },
    related: [{ href: '/web3-business-development', label: 'See my Web3 business development work' }],
  },
  {
    kind: 'article',
    slug: 'late-deliveries-and-repeat-customers',
    path: '/writing/late-deliveries-and-repeat-customers',
    name: 'What 99,441 orders showed about late deliveries',
    title: 'Late Deliveries and Repeat Customers: 99,441 Orders Analysed',
    description:
      'What 99,441 Brazilian e-commerce orders show about late deliveries, review scores and repeat customers, and the four recommendations that followed.',
    eyebrow: 'Data analysis',
    h1: 'What 99,441 orders taught me about late deliveries and repeat customers',
    published: DATE,
    updated: DATE,
    body: `Late deliveries cost an online shop more than one bad review. In the Olist dataset of 99,441 Brazilian e-commerce orders, customers rated on-time orders 4.3 stars on average and orders more than 8 days late 1.7 stars. Only 2.2% of customers ever placed a second order. I spent four weeks turning nine raw tables into a dashboard and four recommendations, and two of my own findings failed the checks along the way.

## The numbers that matter

| Measure | Value |
| --- | --- |
| Revenue from delivered orders | R$15.4M |
| Average order value | R$159.83 |
| Orders that arrived late | 6.8% |
| Average review score | 4.16 out of 5 |
| Customers who ever came back | 2.2% |

## Week 1: make the data trustworthy

The data came as nine linked tables. I modelled them into a star schema with two fact tables and four dimensions, and wrote 14 automated checks so no row went missing and revenue reconciled to the cent. One check exposed a trap: the customer ID changes with every order. Using the real customer key showed 96,096 actual customers, and every retention number depends on that fix.

## Week 2: analyse, then try to break it

I built a monthly KPI layer in SQL with a written definition for every metric, then ran 12-month cohort retention and RFM segmentation of 95,000 customers into seven groups. Then I tested my own conclusions. Two didn't survive:

- **"Repeat buyers come back within 28 days."** 28% of these "repeat customers" had split one shopping trip into several orders. Counting real return visits, the typical wait is 74 days.
- **"A late first order makes customers less likely to return."** Late orders cluster in certain months. Comparing customers who joined at the same time, the effect isn't statistically significant.

If I had published after week 2 without those checks, two of the headline findings would have been wrong.

## Weeks 3 and 4: a dashboard and a report

I published a live Streamlit dashboard anyone can filter by month, state and category, with every number matching the notebooks. Then I built a four-page Power BI executive report for a manager who has five minutes.

## Four recommendations

1. **Set honest delivery dates by region.** Late parcels drop ratings from about 4.3 stars to under 2.
2. **Ask for reviews after delivery.** 74% of reviews on late orders were written before the parcel arrived.
3. **Build a second-purchase programme.** With 2.2% of customers returning, the next sale is the biggest opportunity.
4. **Protect delivery in São Paulo, Rio de Janeiro and Minas Gerais.** These three states bring in 62.5% of revenue.

## What this means for your business

Check your own delivery promise against your actual delivery times, and look at when your customers write reviews. If most of your customers buy once, the cheapest growth you have is a reason to buy twice.

[Open the live dashboard](${OLIST}) · [Read the full case study](/work/olist-ecommerce-bi) · [Code on GitHub](${OLIST_CODE})`,
    cta: {
      title: 'Have data you want answers from?',
      body: 'Send me the question you want answered.',
      href: '/contact',
      label: 'Send me your data question',
    },
    related: [{ href: '/data-analyst', label: 'See how I work as a data analyst' }],
  },
  {
    kind: 'article',
    slug: 'growth-without-reach',
    path: '/writing/growth-without-reach',
    name: 'Growth Without Reach: five African economies',
    title: 'Growth Without Reach: 5 African Economies, 2020 to 2024',
    description:
      'What World Bank data on Nigeria, Kenya, Ghana, South Africa and Egypt shows about economic growth that never reaches ordinary people, 2020 to 2024.',
    eyebrow: 'Data analysis · Economics',
    h1: 'Growth Without Reach: what five African economies show about growth and welfare',
    published: GWR_DATE,
    updated: GWR_DATE,
    body: `Five of Africa's biggest economies all grew between 2020 and 2024. Most of their people didn't feel it. I pulled five years of World Bank data on Nigeria, Kenya, Ghana, South Africa and Egypt with Python to find out why, and published the results in June 2026. In December I re-checked every number against the source, found nine mistakes, and corrected them in a second edition. Both the findings and the corrections are below.

[Download the full report (PDF, 18 pages)](/growth-without-reach-second-edition.pdf)

## The question

If five major African economies have all grown since 2020, why does daily life for ordinary people tell a different story?

## The data

Every figure comes from the World Bank Open Data API, pulled in Google Colab with the \`wbgapi\` library: GDP growth, inflation, unemployment, exchange rates, GDP per person, extreme poverty and foreign direct investment, for 2020 to 2024. That gives 25 country-years for the main indicators.

## The macro scorecard

I ranked each country from 1 (best) to 5 (worst) on four measures and added up the ranks. Lowest total wins.

| Country | GDP growth (avg) | Inflation (avg) | Unemployment (avg) | Currency index 2024 | Total | Overall |
| --- | --- | --- | --- | --- | --- | --- |
| Kenya | 4.5% | 6.3% | 5.6% | 127 | 8 | 1st |
| Ghana | 3.7% | 22.4% | 3.0% | 253 | 12 | Joint 2nd |
| South Africa | 0.4% | 5.1% | 32.2% | 111 | 12 | Joint 2nd |
| Egypt | 3.9% | 17.3% | 7.1% | 287 | 13 | 4th |
| Nigeria | 1.3% | 21.4% | 4.2% | 412 | 15 | 5th |

The currency index sets 2020 at 100. Nigeria's 412 means a dollar cost about four times as many naira in 2024 as in 2020: the naira lost about 76% of its value.

## Finding 1: the best economy on paper has the most poverty

Kenya tops the scorecard. It also has the highest extreme-poverty rate of the four countries with data: 45.5% of Kenyans lived on less than $3.00 a day in 2022.

| Country | Below $3.00 a day | GDP per person, 2024 |
| --- | --- | --- |
| Kenya | 45.5% (2022) | $1,859 |
| Nigeria | 41.8% (2022) | $2,325 |
| South Africa | 17.4% (2022) | $5,716 |
| Egypt | 1.4% (2021) | $4,138 |
| Ghana | no recent survey | $2,173 |

GDP per person is in constant 2015 US dollars. South Africa ranks joint second on the scorecard but has the lowest poverty rate of the three countries with large poverty, held down mainly by social grants rather than jobs: one in three people in its labour force is unemployed.

## Finding 2: inflation and a falling currency move together

Across the 25 country-years, high inflation and a weakening currency went together (correlation 0.74, p < 0.001). The link was strongest in Nigeria (0.94) and Egypt (0.83). Kenya and South Africa kept both inflation and their currencies relatively stable. This shows the two move together; it doesn't prove which one drives the other.

## Finding 3: Nigeria's growth isn't reaching most Nigerians

- GDP fell 6.4% in 2020, the deepest drop of the five, then grew 4.1% in 2024.
- Inflation reached 33.2% in 2024, and Nigeria was the only one of the five where it was still rising.
- The naira lost about 76% of its dollar value between 2020 and 2024.
- 41.8% of Nigerians, about 93 million people, lived below $3.00 a day in 2022.
- Net foreign direct investment averaged 0.4% of GDP.
- GDP per person in 2024 ($2,325) was still about 10% below its 2015 level ($2,586).

The economy is growing in total. With the population growing by more than 2% a year, that growth is shared among more people every year, and most of them are not better off.

## What I corrected in the second edition

Re-checking published work is part of the job, so here is everything the first edition got wrong:

1. **Egypt was not the only economy to stay positive in 2020.** Ghana also grew (+0.5%).
2. **Nigeria did not have the strongest growth in 2024.** Ghana (5.8%) and Kenya (4.7%) grew faster than Nigeria (4.1%).
3. **The poverty line is $3.00 a day, not $2.15.** The World Bank updated the indicator; my figures were right, the label wasn't.
4. **About 93 million Nigerians live in extreme poverty**, not "over 85 million".
5. **Ghana and Nigeria do have GDP-per-person data.** I'd marked Ghana as missing and left Nigeria out.
6. **Egypt's inflation eased in 2024.** It peaked at 33.9% in 2023 and fell to 28.3%.
7. **Kenya did not rank first on every indicator.** My own scorecard put it 3rd on unemployment and 2nd on currency.
8. **Ghana and South Africa tie on the scorecard** at 12 points each. I had ranked them 2nd and 3rd.
9. **Two of my four correlations aren't statistically significant** with only 25 data points, and I'd read one of them as a trend.

None of these changed the three findings above. The second edition also adds charts, a p-value for every correlation, and an appendix with all 25 rows of data, so you can check any number yourself.

## Limits of this analysis

- Poverty surveys are rare: for 2020 to 2024, Ghana has none, and Egypt, Nigeria and South Africa have one each.
- Official unemployment in Nigeria counts informal work as employment, so 3% to 6% understates how many people lack decent work.
- 25 country-years is a small sample. Treat the correlations as patterns worth testing, not laws.
- The World Bank revises past figures, so a later data pull may differ slightly.

## What I'd look at next

State-level poverty within Nigeria, ECOWAS trade flows, whether mobile money adoption tracks poverty reduction in Kenya, and South Africa's unemployment by sector.

[Download the full report (PDF)](/growth-without-reach-second-edition.pdf) · [See my other data work](/data-analyst)`,
    cta: {
      title: 'Want your data checked this carefully?',
      body: 'Send me the question you want answered. I reply within 5 working days.',
      href: '/contact',
      label: 'Send me your data question',
    },
    related: [{ href: '/data-analyst', label: 'See how I work as a data analyst' }],
  },
  {
    kind: 'article',
    slug: 'how-i-test-a-live-car-marketplace',
    path: '/writing/how-i-test-a-live-car-marketplace',
    name: 'How I test a live car marketplace',
    title: 'How I Test a Live Car Marketplace Before Every Release',
    description:
      'Case study: the four checks every Korrect Cars release passes in under two minutes: TypeScript, 96 API tests, Playwright on phone and desktop, and Docker.',
    eyebrow: 'Case study · Testing',
    h1: 'How I test Korrect Cars, a live car marketplace, before every release',
    published: TEST_DATE,
    updated: TEST_DATE,
    body: `Korrect Cars is a live car marketplace in Lagos. Partner dealers list their own cars, buyers check monthly payments with Pay Small Small, and staff run the site from a private console. One bad release could show a dealer someone else's cars, put the same car up twice, or show a buyer the wrong monthly payment. So nothing reaches the live site until four sets of checks have passed. On GitHub Actions the whole run takes under two minutes.

## The four checks on every push

| Check | What it proves | Time |
| --- | --- | --- |
| TypeScript over the JavaScript | No wrong types or missing fields in the server code | seconds |
| 96 API tests on Node's built-in test runner | The rules of the business still hold | about 16 seconds |
| Playwright on a phone and a desktop screen | A buyer can browse, open a car, work out payments and sign in | about 11 seconds |
| Docker Compose with MySQL | The real build starts, loads the stock and serves a car page | under a minute |

The API tests run against Node's built-in SQLite, so they need no database server. Each run starts from a fresh, empty database.

## Tests that read like the business rules

I name each test after the rule it protects, so a failing test tells you which promise broke. Some of the 96:

- **Every dealer route keeps sellers apart.** One dealer signs in and tries to open, edit and mark as sold another dealer's car. Every attempt must come back "not found", and the car must not appear in their list or their buyer leads.
- **Ten saves of the same new VIN at the same moment: exactly one wins.** The test fires ten listings for one car at once. One gets through and the other nine are refused, and the database holds exactly one live listing.
- **Wrong passwords lock the account after 5 tries.**
- **A customer account can never reach the staff API.**
- **Pay Small Small estimate: 40% deposit and 20% charge on the balance.** The browser test checks the same figures on the home page calculator, down to the naira.
- **The Paystack webhook refuses anything without a valid signature.**
- **SIGTERM stops the app cleanly:** requests finish, the database closes and the process exits with code 0.
- **36 states and the FCT, and 774 LGAs,** the official number in each state, so search by location never misses a car.

## The browser tests

Playwright runs each browser test twice, as a Pixel 7 phone and as a desktop Chrome window. Many buyers browse on their phones, so a layout that only works on a laptop counts as broken. The tests do what a buyer does:

1. Open the car list, pick a car and check it shows a price (or "Call for price") and a WhatsApp button.
2. Put a ₦10 million car into the Pay Small Small calculator with a 40% deposit over 24 months, and check it shows ₦4,000,000 down, ₦300,000 a month and ₦11,200,000 in total.
3. Register, sign in and reach the account page.

In CI a failed browser test gets one retry, and if it still fails the run keeps a report with a trace of every step.

## The start-up test

Tests on SQLite don't prove the real app starts on MySQL. So a separate job builds the Docker image, starts it with MySQL, waits for the health check, then requests the home page and a real car page from the sample stock. If the build is broken, this job fails before anything reaches the server.

## After the checks pass

A green run goes to a private staging copy first. Before the live site is updated, the deploy backs up the live database, and if the backup comes out empty it stops. Database changes run once, in order, and a restart never runs one twice. There's a test for that too.

## What I'd copy from this

- **Write a test for every bug you fix.** The project's README asks for one with every fix.
- **Test rules, not code.** A test called "a second dealer cannot list a car that is already live" still makes sense to someone reading it in a year.
- **Fire the dangerous request at the same moment.** Races don't show up when you test one request at a time.
- **Test on a phone screen,** not only on the laptop you build on.

[Read how I rebuilt Korrect Cars](/writing/rebuilding-korrect-cars-wordpress-to-node) · [Visit korrectcars.com](https://www.korrectcars.com) · [Code on GitHub](https://github.com/shykeys-data/korrectcars-app)`,
    cta: {
      title: 'Want releases you can trust?',
      body: "Tell me about your app and I'll send a testing plan within 5 working days.",
      href: '/contact',
      label: 'Send me your app',
    },
    related: [{ href: '/full-stack-developer', label: 'See my full-stack work' }],
  },
  {
    kind: 'article',
    slug: 'crypto-community-kpis',
    path: '/writing/crypto-community-kpis',
    name: 'Crypto community KPIs beyond member count',
    title: 'Crypto Community KPIs: What to Track Beyond Member Count',
    description:
      'The seven numbers I check every week in a crypto exchange community: active members, new-member retention, traders, creator sign-ups, classes and safety.',
    eyebrow: 'Community management',
    h1: 'Crypto community KPIs: what to track beyond member count',
    published: KPI_DATE,
    updated: KPI_DATE,
    body: `A crypto group with 25,000 members can still be a quiet room. Member count tells you how many people joined. It doesn't tell you how many read this morning's brief, how many came back after their first week, or how many ever placed a trade.

The exchange community I manage went from zero to more than 25,000 members in under a year, and more than 7,000 of those members became active futures traders. The second number is the one the business cares about, and member count alone would never have shown it. Here are the seven numbers I check every week instead.

## The seven numbers

| KPI | What it tells you | Where to get it |
| --- | --- | --- |
| Weekly active members | How many people are actually in the room | Telegram group statistics |
| New-member retention | Whether people who join stay past their first month | Joins and leaves per week |
| Members who trade | Whether the community moves the business | Tracked links or codes from the exchange |
| Sign-ups by source | Which creators and campaigns bring traders | One link or code per source |
| Class attendance | Whether education reaches people | Live session numbers |
| Questions answered | Whether members trust the room | Open questions at the end of each day |
| Spam and scams removed | Whether the room is safe | Moderation bot logs |

## 1. Weekly active members

Count the people who posted, replied, reacted or voted in a poll in the last seven days. Telegram gives larger groups a statistics page with members, messages and the people who post. Watch the share of active members, not only the total. A morning habit moves this number more than anything else: our group opens every day with a 7AM market brief, and quiet members reply to it because it's easy to reply to.

## 2. New-member retention

Every week, look at how many people joined and how many left. If a creator campaign brings 2,000 joins and 1,500 leave within a month, the campaign bought a spike, not members. Check where the leavers came from before you pay for the next one.

## 3. Members who become traders

For an exchange, this is the number that pays for the community. Give the group its own sign-up link or referral code, then follow it through sign-up, first deposit and first trade. When you know how many members trade, you can show the business exactly what the community earns.

## 4. Sign-ups by source

Give every creator, campaign and event its own link or code. I judge creator partnerships on sign-ups, not impressions, and renew only the ones whose audiences trade. Creators with big follower counts don't always bring traders.

## 5. Class attendance

Weekly live trading classes take new members from futures basics to risk management. Track who attends, who asks questions and who trades in the following weeks. At Gate.io, monthly classes turned an estimated 2,000 to 3,000 members into active traders. Attendance also tells you which topics to teach next.

## 6. Questions answered

Members judge a crypto community by what happens when something goes wrong: a stuck withdrawal, a missing deposit, a fee they don't understand. At the end of each day, count the questions still open. Escalate user problems to support quickly, before a private worry becomes a public complaint.

## 7. Spam and scams removed

A growing crypto group attracts fake admins, scam links and spam bots. Count the spam messages and fake accounts you remove each week. Your moderation bot's log will give you the number. ([How I built mine](/writing/how-to-build-a-telegram-moderation-bot).) A sudden jump usually means a scam wave is starting, and members need a warning pinned.

## A weekly report in five lines

Every week I put these numbers in one short report:

1. Members and weekly active members, with the change from last week.
2. Joins, leaves and where the new members came from.
3. Sign-ups, first deposits and active traders from the community.
4. Classes, AMAs and games held, with attendance.
5. Questions open, problems escalated and scams removed.

If you only track one number beyond member count, track members who trade. It's the number your exchange will ask about.

[Read how I grew the community to 25,000+](/writing/growing-a-crypto-community-in-africa) · [Five lessons from launching an exchange in Nigeria](/writing/launching-a-crypto-exchange-in-nigeria)`,
    cta: {
      title: 'Want a community that trades, not just grows?',
      body: "Tell me where your community is today and I'll show you what I'd track first.",
      href: '/contact',
      label: 'Talk to me about your community',
    },
    related: [{ href: '/web3-community-manager', label: 'See how I work as a Web3 community manager' }],
  },
  {
    kind: 'article',
    slug: 'building-korrect-jobs',
    path: '/writing/building-korrect-jobs',
    name: 'Building Korrect Jobs',
    title: 'Building Korrect Jobs: A Job Board for Applicants in Africa',
    description:
      'Case study: how Korrect Jobs reads 9 job sources, keeps only jobs open to people in Africa, scores every post for scams, and runs on one Node process.',
    eyebrow: 'Case study · Full-stack',
    h1: 'Building Korrect Jobs, a job board that only shows jobs people in Africa can apply for',
    published: KJOBS_DATE,
    updated: KJOBS_DATE,
    body: `Search "remote jobs" from Lagos or Nairobi and a lot of what you find says "remote" and means "remote, but only in the US". You read the whole post, then find the line that rules you out. Some of the rest ask for a "registration fee" before an interview.

[Korrect Jobs](https://korrectjobs.com) went live on 18 December 2026 to fix both problems. Every job on it is open to people in at least one African country, every job says exactly which countries can apply, and every post is scored for scam signals before anyone sees it. Job seekers never pay. Uwem of [Youkay Media](https://youkaymedia.com.ng) designed the UI and UX, and I wrote the code in TypeScript with NestJS, server-rendered React and MySQL.

## Where the jobs come from

The site reads nine sources: Remote OK, Jobicy, Himalayas, Arbeitnow and RemoteJobs.org, plus company job boards on Greenhouse, Lever, Ashby and Workable. Employers can also post directly, for free.

Each job keeps a link to the page where it was first posted, and the Apply button sends you there. Korrect Jobs doesn't collect CVs. A job closes when its source drops it, when its closing date passes, or after 30 days, so the list doesn't fill up with dead posts.

The same job often appears on two or three sources. Before saving, the importer cleans the title (dropping words like "Remote" and "Senior") and checks it against the company, so one job shows once.

## Who can apply: the rule that decides everything

Every job gets one of six labels:

| Label | Meaning | What happens |
| --- | --- | --- |
| Countries | Open to a named list of African countries | Published, with the list shown |
| Africa | Open anywhere in Africa | Published |
| EMEA | Europe, the Middle East and Africa | Published |
| Worldwide | Open to anyone | Published |
| Not Africa | Names only places outside Africa | Never published |
| Unclear | No usable location | Sent to a moderator |

Location text arrives in every shape: "Remote - Nigeria, Kenya", "Anywhere", "EMEA", "Lagos, NG". The parser knows all 54 African countries with their other names, so "Ivory Coast" counts as Côte d'Ivoire. It matches longer names first, so "South Africa" never reads as "Africa", and it ignores look-alikes such as Papua New Guinea.

The trickiest case is the fake worldwide job. If a post says "Worldwide" but the description says "must be based in the US" or "authorised to work in the UK", it gets the Not Africa label and never goes live. On-site and hybrid jobs only count when the office is in an African country.

## Scoring every post for scams

Before a job goes live, it gets a scam score out of 100. Asking applicants to pay a fee or deposit adds 60 points. Paying in crypto or asking for an "investment" adds 40. Moving applicants to WhatsApp or Telegram adds 25, and so does network-marketing language. Link shorteners, personal email addresses, all-caps titles, entry-level jobs paying far above the market and very thin descriptions add smaller amounts.

| Score | What happens |
| --- | --- |
| Under 30 | Goes live |
| 30 to 69 | Waits for a moderator |
| 70 or more | Rejected |

Posts sent in directly by employers get a stricter look than jobs read from company job boards. Visitors can report a job too, and three open scam reports hide it until a moderator checks.

## Helping people find the right job

- **Pages for each country and for major cities.** /remote-jobs-kenya lists remote jobs open to Kenya, and /jobs-in-lagos lists jobs in Lagos.
- **Email job alerts.** You choose a search and a country, then confirm by email before anything is sent. Every alert email has an unsubscribe link.
- **Recommendations without an account.** Your recent searches are kept in your own browser, not in a database. When the site recommends jobs, the browser sends only the search words.
- **Auto-posting.** New jobs can go out to a Telegram channel and a LinkedIn page on their own, with a daily limit so followers aren't flooded.

## Built to be found by Google and AI search

Every job page carries JobPosting structured data, so Google can show it in job search. Sitemaps list every live job. When jobs open or close, the site tells Bing through IndexNow within minutes, and Bing's index also feeds ChatGPT search and Copilot. An llms.txt file gives AI tools a plain summary of the site.

## Running it on shared hosting

The site runs on DirectAdmin shared hosting, so there's no Docker and no Redis, and only 8 MySQL connections per account. I wrote each big decision down as a short decision record:

- **One Node process.** NestJS serves the API and also hands every page request to React Router's server renderer. Pages call the services directly, with no extra HTTP call.
- **Background work on a cron job.** A worker starts every 5 minutes, takes a MySQL lock so two runs never overlap, and stops itself after 4 minutes. Tasks wait in a MySQL table.
- **Kysely and plain SQL migrations instead of Prisma.** Prisma downloads a native engine when it installs, and the build machine couldn't reach the server it downloads from. Kysely is plain JavaScript, and the SQL I read is the SQL that runs.
- **A connection budget.** The website gets 3 connections, the worker 2 and staging 2, which leaves 1 spare.

## How a change reaches the live site

Every push to main runs the tests on a real MySQL 8 database, including Playwright browser tests that act like a visitor and like an admin. If they pass, the server builds a staging copy, checks it like a visitor, then releases the same commit to korrectjobs.com and checks that too. A rollback is one button: pick an earlier commit, and the release refuses any commit that didn't pass the tests. An uptime check runs every 15 minutes and opens a GitHub issue when the site is down.

## What I'd take into the next project

- **Write the hardest rule first.** Here, that was deciding who can apply. The rest of the site depends on it.
- **Score instead of block.** A points system with a moderation band in the middle catches scams without throwing away real jobs.
- **Design for the server you actually have.** One process, a cron worker and a fixed connection budget fit shared hosting well, and the same code can move to a bigger server later.

[Visit korrectjobs.com](https://korrectjobs.com) · [Code on GitHub](https://github.com/shykeys-data/kjobs) · [How I test Korrect Cars](/writing/how-i-test-a-live-car-marketplace)`,
    cta: {
      title: 'Need a platform built for African users?',
      body: "Tell me what you want to build and I'll send a plan and a quote within 5 working days.",
      href: '/contact',
      label: 'Send me your brief',
    },
    related: [{ href: '/full-stack-developer', label: 'See my full-stack work' }],
  },
  {
    kind: 'article',
    slug: 'why-is-my-website-slow-on-mobile',
    path: '/writing/why-is-my-website-slow-on-mobile',
    name: 'Why your website is slow on mobile',
    title: 'Why Is My Website Slow on Mobile? What to Check First',
    description:
      'Test your site free, read the report in plain English and see what to fix first. One misplaced file held my own site at 75. Moving it took the score to 97.',
    eyebrow: 'Website speed',
    h1: 'Why is my website slow on mobile? How to test it and what to check first',
    published: SPEED_DATE,
    updated: SPEED_DATE,
    body: `Your website is usually slow on mobile for one of four reasons: the images are too big, the page loads too many extra scripts, the server takes too long to answer, or files load in the wrong order. A free Google test tells you which one you have, and it takes about a minute.

My own site had the fourth problem. It scored 75 out of 100 on mobile. I moved one file and it scored 97. If I had paid for a redesign, I could have spent the money and kept the fault.

## How to test your site for free

1. Open [PageSpeed Insights](https://pagespeed.web.dev), Google's free test. You don't need an account.
2. Paste the address of the page your customers land on first, then press Analyze.
3. Stay on the Mobile tab. Your desktop score will usually be higher, so don't let it comfort you.
4. Write down the Performance score, then run the test twice more. Scores move a little each time, so use the middle one.
5. Test one more page that makes you money, such as a product page or your booking page.

Google calls [90 and above good](https://developers.google.com/speed/docs/insights/v5/about), 50 to 89 needs work, and below 50 is poor. If enough people visit your site, the top of the report also shows how fast it was for real visitors. Trust that part over the score.

## How to read the report

You can ignore most of the report. Three numbers cover what your customer feels.

| In the report | What your customer feels | Google's target |
| --- | --- | --- |
| Largest Contentful Paint (LCP) | How long until the main picture or headline shows | 2.5 seconds or less |
| Interaction to Next Paint (INP) | How long the page takes to react to a tap | 200 milliseconds or less |
| Cumulative Layout Shift (CLS) | How much the page jumps while it loads | 0.1 or less |

The targets come from [Google's Web Vitals guide](https://web.dev/articles/vitals). INP only appears when Google has enough real visits to your site, so a small site may not see it.

## What a jumping page is

You open a site on your phone and go to tap "Call us". A banner loads above it, everything drops down, and you tap an advert instead. That is layout shift. The page keeps moving after you've started using it.

Google's guide to [layout shift](https://web.dev/articles/optimize-cls) names the usual causes: images with no size set, adverts and embeds that arrive late, and fonts that change the size of the text when they load. In each case the browser didn't know how much space to leave.

## How one file cost my site 22 points

My homepage jumped so badly that Google scored the shift at 1.0, ten times its limit.

The cause was my stylesheet, the file that tells the browser how the page should look. It loaded at the end of the page. On a slow phone, the browser drew the page first and got the styling instructions later. A full-screen block that should have stayed hidden showed for a moment, then everything snapped into place.

I moved the stylesheet into the head, the part of the page a browser reads first. The shift fell from 1.0 to 0.008, and the mobile score went from 75 to 97. I changed no pictures and no text.

The technical version is in [how I built this site](/writing/server-rendered-react-on-shared-hosting).

## What to check first

Match your worst number to the likely cause, then start there.

### The main content appears late (LCP over 2.5 seconds)

- **Big images.** A photo straight from a phone camera can be several megabytes. Resize it to the width it shows at, save it as WebP and compress it.
- **A slider or video at the top.** Try one still image instead and test again.
- **A slow server.** If the report says the server was slow to respond, ask your host about caching before you pay for a bigger plan.

### The page reacts slowly to taps (INP over 200 milliseconds)

- **Too many plugins and scripts.** Chat widgets, pop-ups, trackers and old plugins all run on your customer's phone. Remove the ones nobody uses.

### The page jumps (CLS over 0.1)

- **Images with no size.** Ask your developer to set a width and height on every image.
- **Late banners and adverts.** Leave a space for them before they load.
- **Styles that load late.** This was mine. Ask whether the main stylesheet loads in the page head.

Change one thing, test again, and keep a note of the score. If you change five things in one go, you won't know which one worked.

## What to ask your developer

Send them the link to your report with these four questions:

1. Which of the three numbers is failing, and on which pages?
2. What is causing it?
3. What will you change, and what do you expect the number to be afterwards?
4. Will you send me the same test before and after?

If the answer to all four is "you need a new website", get a second opinion. A redesign can carry the same fault across.`,
    faq: [
      [
        'What is a good PageSpeed score on mobile?',
        'Google counts 90 and above as good, 50 to 89 as needing improvement and below 50 as poor. If your report shows data from real visitors, look at that first.',
      ],
      [
        'Why is my website fast on desktop but slow on mobile?',
        'Phones have slower processors and often a weaker connection. The same images and scripts that a laptop handles easily take longer on a phone.',
      ],
      [
        'Do I need a new website to fix a slow one?',
        'Often you do not. Test it first and find the cause. My score went from 75 to 97 after I moved one file.',
      ],
    ],
    cta: {
      title: 'Not sure what your report means?',
      body: "Send me your web address. I'll run the test, tell you what is slowing the site down and what I'd fix first, within 5 working days.",
      href: '/contact',
      label: 'Send me your website',
    },
    related: [{ href: '/full-stack-developer', label: 'See my full-stack work' }],
  },
  {
    kind: 'article',
    slug: 'how-to-build-a-telegram-moderation-bot',
    path: '/writing/how-to-build-a-telegram-moderation-bot',
    name: 'How to build a Telegram moderation bot',
    title: 'How to Build a Telegram Moderation Bot: Python and Node.js',
    description:
      'The rules, checks and tests behind a Telegram moderation bot I built twice, in Python and Node.js, for a crypto group of 25,000+ members. Code on GitHub.',
    eyebrow: 'Bots and automation',
    h1: 'How to build a Telegram moderation bot: what I learned building one twice',
    published: BOT_DATE,
    updated: BOT_DATE,
    body: `To build a Telegram moderation bot, write the rules first, make the bot an admin that can delete messages and ban users, then run every new and edited message through a list of checks. The code is the easier half. Most of the work is deciding who gets banned, who gets a warning and who waits for a human.

I built mine twice, first in Python and then in Node.js. It's called KorrectBot, and [the code for both builds is on GitHub](https://github.com/shykeys-data/korrectbot). I run it as a personal tool. It isn't the official bot of any group, so read this as a build log.

## The problem in a group of 25,000+ members

I manage a crypto exchange community with more than 25,000 members. A group that size attracts the same four problems:

- **Fake admins.** Someone copies an admin's name and photo, then messages members privately to "help" with a withdrawal.
- **Phishing links.** A site that looks like the exchange asks for a password or a seed phrase.
- **Spam.** The same message arrives from several accounts within minutes.
- **Raids.** Dozens of accounts join together and post before anyone reacts.

Moderators sleep and scammers know it. I wanted a bot that acted in seconds, ran on my own server and had no subscription.

## Write the requirements before the code

I wrote a requirements document before I opened an editor. It had 15 numbered requirements, and the numbers are still in the code comments of both builds. These are the ones that do most of the work:

| Requirement | What the bot must do |
| --- | --- |
| Join gate | Mute new members until they tap the right button, and remove them after 3 minutes without an answer |
| Link filter | Check every link against official links, blocked domains and public phishing lists |
| Impersonation | Compare names, usernames and profile photos with the real admins |
| Spam and flood | Catch fast posting, repeated text, mass tagging and sticker floods |
| Probation | Hold back links and media until a member has spent 24 hours in the group and sent 10 messages |
| Raid mode | Switch to a harder check when 25 people join within a minute |
| Reports and review | Let members report a message and let admins act with one tap |
| Audit log | Record every action, who took it and why |

Decide what the bot must leave alone too. Mine has to let people chat normally in Pidgin, and both builds have a test for that.

## Set up the bot in Telegram

1. Message @BotFather, send /newbot and keep the token somewhere private. Anyone who has it controls your bot.
2. Send /setprivacy and choose Disable, so the bot can read every message it needs to check.
3. Add the bot to your group and make it an admin with two rights: delete messages and ban users.
4. Create a private group for your admins. The bot sends its alerts there.
5. Ask Telegram for member updates in your code. They don't arrive by default, and without them the bot can't see who joined.

The full list of methods is in [Telegram's Bot API documentation](https://core.telegram.org/bots/api).

## How the checks work

Every message goes through the same checks in the same order, and the first one that fails decides what happens.

### Links

The bot pulls out every link, including hidden ones. Scammers write "example[.]com", put a link behind an innocent word, or post a clean message and edit the link in later. So edited messages are checked again.

Then the bot asks four questions. Is it one of our official links? Is it on a phishing list? Does it contain our brand name on a domain we don't own? Is it an invite or a referral code? The phishing lists refresh every 6 hours, and the bot keeps the old copy if a download fails.

### Fake admins

Scammers swap letters that look alike: a zero for an "o", "rn" for "m", or a Cyrillic letter that looks identical. The bot turns each name into a plain version first, then compares it with the real admins. A name that is 85% similar gets flagged. It also compares profile photos, because copying the picture is the easy part of the scam.

A flagged account is restricted, not banned. Real members share names with admins, so a person makes the final call.

### Spam

Fast posting is simple to count. The more useful check looks across accounts: when three different people post the same text within five minutes, the bot removes every copy and mutes the accounts.

## Treat new and old members differently

This choice matters more than any single filter. The same link gets a different answer depending on who posted it:

| What was posted | New member | Established member |
| --- | --- | --- |
| Known phishing or fake brand link | Removed, account banned | Removed, account warned |
| Unknown link | Held for an admin to review | Allowed |
| Photo or video | Removed during probation | Allowed |

A brand new account posting a phishing link is almost certainly a scammer. A member of six months who does it may have been hacked or fooled, and a ban would lose a real person.

## Python first, then Node.js

The Python build came first. I wrote the second one in Node.js because some hosting plans only run Node apps, and I wanted the bot to work there too.

| | Python | Node.js |
| --- | --- | --- |
| Telegram library | python-telegram-bot 21 | My own small client |
| How updates arrive | The bot asks Telegram for them | It asks, or Telegram sends them to a web address |
| Database | SQLite | SQLite, built into Node.js |
| Packages required | 5 | None (1 optional, for photo checks) |
| Automated tests | 51 | 29 |

Pick Python if you have a server and want a mature library that handles Telegram's limits for you. Pick Node.js if your host only runs Node apps or you want fewer packages to keep updated. The rules matter more than the language.

## Test the bot without a real group

You can't test a ban on real members. Both builds have a fake Telegram server that sends made-up messages and records what the bot does in return.

One test starts the real Python bot, sends it "claim your bonus at acme-airdrop.xyz now", then checks three things: the message was deleted, the admins were alerted, and the bot's token never appeared in the logs. Other tests send ordinary Pidgin chat and check that the bot leaves it alone. A moderation bot that annoys real members is worse than none.

GitHub runs both sets of tests on every change.

## What I'd tell you before you start

- **Write the rules on one page first.** When I moved to Node.js, I had a finished list to build against and check against.
- **Log everything.** When a member asks why they were muted, you need the reason and the time.
- **Give uncertain cases to a person.** Let the bot act alone on clear scams and send the rest to your admins.
- **Protect the bot's own token.** Mine is stripped out of logs and error messages, because a leaked token hands the bot to a stranger.
- **Tell members what the bot does.** Mine posts the safety rules three times a day, starting with the one that stops most scams: admins never message you first.

[Get the code on GitHub](https://github.com/shykeys-data/korrectbot) · [The community numbers I track every week](/writing/crypto-community-kpis)`,
    faq: [
      [
        'Is Python or Node.js better for a Telegram bot?',
        'Both work well. Python has a mature Telegram library that handles rate limits for you. Node.js suits hosting plans that only run Node apps, and my Node.js build needs no required packages.',
      ],
      [
        'Can a Telegram bot delete messages and ban users?',
        'Yes, if you make it an admin of the group and give it the rights to delete messages and ban users. Turn off privacy mode in BotFather too, so it can read every message.',
      ],
      [
        'Does a Telegram moderation bot cost money to run?',
        "Telegram doesn't charge for bots. You pay for the server it runs on. Free ready-made bots also exist, and they are enough for many small groups.",
      ],
    ],
    cta: {
      title: 'Need a bot for your community?',
      body: "Tell me what goes wrong in your group today and I'll send a plan and a quote within 5 working days.",
      href: '/contact',
      label: 'Tell me about your group',
    },
    related: [
      { href: '/full-stack-developer', label: 'See my full-stack work' },
      { href: '/web3-community-manager', label: 'See how I work as a Web3 community manager' },
    ],
  },
];

/**
 * Three articles to read next, per page. Picked by topic, and so that every article is linked
 * from at least three others: search engines find and rank pages through these links.
 */
const READ_NEXT: Record<string, [string, string, string]> = {
  'full-stack-developer': [
    'rebuilding-korrect-cars-wordpress-to-node',
    'building-korrect-jobs',
    'why-is-my-website-slow-on-mobile',
  ],
  'web3-community-manager': [
    'growing-a-crypto-community-in-africa',
    'crypto-community-kpis',
    'how-to-build-a-telegram-moderation-bot',
  ],
  'web3-business-development': [
    'launching-a-crypto-exchange-in-nigeria',
    'growing-a-crypto-community-in-africa',
    'crypto-community-kpis',
  ],
  'data-analyst': ['late-deliveries-and-repeat-customers', 'growth-without-reach', 'crypto-community-kpis'],
  'rebuilding-korrect-cars-wordpress-to-node': [
    'how-i-test-a-live-car-marketplace',
    'building-korrect-jobs',
    'server-rendered-react-on-shared-hosting',
  ],
  'server-rendered-react-on-shared-hosting': [
    'why-is-my-website-slow-on-mobile',
    'building-korrect-jobs',
    'how-i-test-a-live-car-marketplace',
  ],
  'how-i-test-a-live-car-marketplace': [
    'rebuilding-korrect-cars-wordpress-to-node',
    'building-korrect-jobs',
    'how-to-build-a-telegram-moderation-bot',
  ],
  'building-korrect-jobs': [
    'how-i-test-a-live-car-marketplace',
    'server-rendered-react-on-shared-hosting',
    'how-to-build-a-telegram-moderation-bot',
  ],
  'growing-a-crypto-community-in-africa': [
    'crypto-community-kpis',
    'launching-a-crypto-exchange-in-nigeria',
    'how-to-build-a-telegram-moderation-bot',
  ],
  'how-to-build-a-telegram-moderation-bot': [
    'crypto-community-kpis',
    'how-i-test-a-live-car-marketplace',
    'growing-a-crypto-community-in-africa',
  ],
  'launching-a-crypto-exchange-in-nigeria': [
    'growing-a-crypto-community-in-africa',
    'crypto-community-kpis',
    'growth-without-reach',
  ],
  'crypto-community-kpis': [
    'growing-a-crypto-community-in-africa',
    'launching-a-crypto-exchange-in-nigeria',
    'late-deliveries-and-repeat-customers',
  ],
  'late-deliveries-and-repeat-customers': [
    'growth-without-reach',
    'crypto-community-kpis',
    'why-is-my-website-slow-on-mobile',
  ],
  'why-is-my-website-slow-on-mobile': [
    'server-rendered-react-on-shared-hosting',
    'rebuilding-korrect-cars-wordpress-to-node',
    'how-i-test-a-live-car-marketplace',
  ],
  'growth-without-reach': [
    'late-deliveries-and-repeat-customers',
    'launching-a-crypto-exchange-in-nigeria',
    'growing-a-crypto-community-in-africa',
  ],
};

export const DOCS: Doc[] = [...SKILLS, ...ARTICLES].map((d) => ({
  ...d,
  readNext: (READ_NEXT[d.slug] ?? []).flatMap((slug) => {
    const a = ARTICLES.find((x) => x.slug === slug);
    return a ? [{ path: a.path, title: a.title, description: a.description }] : [];
  }),
}));
const BY_PATH = new Map(DOCS.map((d) => [d.path, d]));

export function docForPath(path: string): Doc | undefined {
  return BY_PATH.get(path);
}
