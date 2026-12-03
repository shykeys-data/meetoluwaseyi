import type { Profile, ProjectInput } from '../../shared/schemas.ts';

/**
 * Launch content, taken from the approved mockup. The seed loads it once; after that,
 * everything is edited in admin. No invented numbers: every figure here came from
 * Oluwaseyi's CV, LinkedIn posts or the published analysis.
 */
const LI = (id: string) => `https://www.linkedin.com/feed/update/urn:li:activity:${id}/`;
const BOOK = 'https://drive.google.com/file/d/1MGE0tIrHogphMomjjWxtnbU8be1UBK72/view';

export const PROFILE: Profile = {
  name: 'Oluwaseyi Oshunwusi',
  headline:
    'Full-stack developer, Web3 community and BD lead, and data analyst in Lagos, Nigeria. Building for the web since 2014.',
  tagline: 'I grow communities, close partnerships, and turn data into decisions.',
  bio: 'I run the Africa community for a global crypto exchange, and before that I grew Gate.io’s Nigeria and Africa community. I’ve built websites since 2014, I analyse data in public, and I’m building Korrect Cars, a car marketplace for Lagos.',
  photo: { id: '/img/headshot.webp', alt: 'Oluwaseyi Oshunwusi smiling, in a white shirt' },
  links: {
    email: 'hello@meetoluwaseyi.com',
    linkedin: 'https://www.linkedin.com/in/oluwaseyi-o-601915b5',
    github: 'https://github.com/shykeys-data',
    x: 'https://x.com/shykeys101',
    telegram: 'https://t.me/oluwamichael',
    cv: undefined,
    booking: undefined,
  },
  experience: [
    {
      when: 'Dec 2024 – now',
      year: 2024,
      role: 'Community Manager (Africa)',
      org: 'Global crypto exchange · Remote',
      current: true,
      projectSlug: 'exchange-community',
      note: 'Zero to 25,000+ members in under 12 months; 7,000+ turned into active futures traders through live lectures. AMAs on X Spaces and Telegram, KOL partnerships, newsletters and campaign visuals.',
    },
    {
      when: '2024 – now',
      year: 2024,
      role: 'Crypto Trader',
      org: 'Shykeys · Self-employed',
      current: true,
      note: 'Active spot and futures trader, so I talk to users as a peer, not a marketer.',
    },
    {
      when: 'Nov 2021 – Mar 2024',
      year: 2021,
      role: 'Web3 Community Manager & BD',
      org: 'Gate.io · Remote',
      current: false,
      projectSlug: 'exchange-community',
      note: 'Grew a 20,000+ Nigeria/Africa community and helped launch Gate.io P2P there. First Nigerian meetup (2022), 30+ X Spaces with 1,000+ live listeners, monthly classes that turned 2,000–3,000+ members into traders, campus programmes with LASU and Yabatech.',
    },
    {
      when: '2022 – 2023',
      year: 2022,
      role: 'Team Lead Manager',
      org: 'Highlights Corner',
      current: false,
      note: 'Led the team across WordPress and social media.',
    },
    {
      when: '2020 – 2023',
      year: 2020,
      role: 'Web Developer & Digital Marketer',
      org: 'Amaget Online Store · Freelance',
      current: false,
      note: 'Google Ads, SEO and SEM, newsletters, landing-page A/B tests and site content.',
    },
    {
      when: '2020 – 2021',
      year: 2020,
      role: 'Administrative Assistant, Operations',
      org: 'Sixteen by Nine Creatives',
      current: false,
      note: 'Deputised as HR and operations lead for 8 staff; coordinated music-video production and kept the books.',
    },
    {
      when: '2016 – 2018',
      year: 2016,
      role: 'Web Developer & Digital Marketer',
      org: 'Blessing Computers / TechnocratNG',
      current: false,
      note: 'Ran Technocrat operations, built client sites in HTML, CSS, JavaScript and WordPress, and ran Google Ads and SEO.',
    },
    {
      when: '2015 – 2016',
      year: 2015,
      role: 'Senior Web Developer',
      org: 'Lantern Books',
      current: false,
      note: 'Started the company’s digital marketing and ran its website and IT.',
    },
    {
      when: '2014',
      year: 2014,
      role: 'Web Developer',
      org: 'HCS Properties',
      current: false,
      note: 'Built the site and ran customer service and social media.',
    },
  ],
  education: [
    { title: 'OND, Computer Science', org: 'Lagos City Polytechnic', year: '2010' },
    {
      title: 'Diploma in Software Development',
      org: 'British Computer Society',
      year: 'Coursework completed',
    },
    { title: 'MERN Stack Professional Course', org: 'Udemy', year: '2024' },
  ],
  certificates: [
    'Data Analyst Capstone',
    'Data Visualization with Python',
    'Data Analysis with Python',
    'Databases & SQL',
    'Python Project for Data Science',
    'Python for Data Science & AI',
    'Dashboards with Excel & Cognos',
    'Excel Basics',
  ].map((title) => ({ title, org: 'IBM', year: '' })),
  languages: [
    { name: 'English', level: 'Fluent' },
    { name: 'Yoruba', level: 'Fluent' },
    { name: 'Hausa', level: 'Conversational' },
  ],
  stats: [
    { value: '25k+', label: 'exchange community members, from zero in under a year' },
    { value: '7k+', label: 'members turned futures traders' },
    { value: '20k+', label: 'Gate.io Nigeria/Africa community' },
    { value: '12 yrs', label: 'building for the web, since 2014' },
  ],
  programs: [
    { name: '7AM market brief', cadence: 'Daily', note: 'Opens the community chat every morning.' },
    { name: 'Live trading classes', cadence: 'Weekly', note: 'Futures basics to risk management.' },
    { name: 'Community games', cadence: 'Weekly', note: 'Quiz polls, Last Commenter, Predict-to-Win.' },
  ],
  now: ['Running a crypto exchange’s Africa community', 'Building Korrect Cars', 'Analysing data in public'],
  writing: [
    {
      kicker: 'Series · 5 posts',
      title: 'Olist BI, built in public',
      link: '/work/olist-ecommerce-bi',
      linkLabel: 'Read the case study',
      posts: [
        {
          kicker: 'Week 4',
          date: '21 Oct 2026',
          title: 'Late parcels, early reviews: what 99,441 orders told me',
          desc: 'Power BI for the first time: a four-page executive report and four recommendations.',
          url: LI('7518612076886601728'),
        },
        {
          kicker: 'Week 3',
          date: '16 Oct 2026',
          title: 'A live dashboard anyone can click through',
          desc: 'Filters by month, state and category, and every number matches the notebooks.',
          url: LI('7516800291485155328'),
        },
        {
          kicker: 'Week 2.1',
          date: '8 Oct 2026',
          title: 'A finding isn’t a finding until you’ve tried to break it',
          desc: 'Seven checks against my own conclusions. Two findings didn’t survive.',
          url: LI('7513901864749486080'),
        },
        {
          kicker: 'Week 2',
          date: '8 Oct 2026',
          title: 'A late delivery doesn’t just cost a star',
          desc: 'Cohort retention, RFM segments and hypothesis tests on 95k customers.',
          url: LI('7513892885935812608'),
        },
        {
          kicker: 'Week 1',
          date: '5 Oct 2026',
          title: '99,441 orders, and only 3.1% came back',
          desc: 'Nine messy tables into a clean star schema, with 14 automated checks.',
          url: LI('7512846673832812544'),
        },
      ],
    },
    {
      kicker: 'Series · Growth Without Reach',
      title: 'Five economies, one question',
      link: BOOK,
      linkLabel: 'Read the free book',
      posts: [
        {
          kicker: 'Episode 3',
          date: '20 Jul 2026',
          title: 'Calm numbers are not good numbers',
          desc: 'South Africa: the best-behaved economy of the five, and the most stuck.',
          url: LI('7484906641071484928'),
        },
        {
          kicker: 'Episode 2',
          date: '16 Jul 2026',
          title: 'The closest thing to a comeback story',
          desc: 'Ghana: the worst inflation spike of the five, and the only line that bends back down.',
          url: LI('7483418183438278657'),
        },
      ],
    },
  ],
  book: { title: 'Growth Without Reach', url: BOOK },
};

type Seed = Omit<ProjectInput, 'links'> & { links: { live?: string; repo?: string; book?: string } };

export const PROJECTS: Seed[] = [
  {
    slug: 'olist-ecommerce-bi',
    title: 'Olist E-commerce BI',
    pillars: ['data'],
    summary:
      'Why customers didn’t come back: late parcels drop ratings from 4.3★ to under 2★, and only 2.2% ever order again. Four weeks, 99,441 real orders, four recommendations.',
    cover: null,
    mark: '',
    stack: ['Python', 'SQL', 'Streamlit', 'Power BI'],
    links: {
      live: 'https://olist-bi-shykeys.streamlit.app',
      repo: 'https://github.com/shykeys-data/olist-ecommerce-bi',
    },
    featured: true,
    sortOrder: 10,
    status: 'published',
    hidden: false,
    caseStudy: {
      meta: [
        { label: 'Data', value: '99,441 orders · 96,096 customers · 9 linked tables' },
        { label: 'Tools', value: 'Python (pandas, SQL), Streamlit, Power BI' },
        { label: 'Built', value: 'Star schema, live dashboard, 4-page executive report' },
        {
          label: 'Links',
          value: 'Live dashboard at olist-bi-shykeys.streamlit.app, code and report on GitHub',
        },
      ],
      kpis: [
        { value: 'R$15.4M', label: 'Revenue from delivered orders', tone: 'plain' },
        { value: 'R$159.83', label: 'Average order value', tone: 'plain' },
        { value: '6.8%', label: 'Orders that arrived late', tone: 'warn' },
        { value: '4.16/5', label: 'Average review score', tone: 'plain' },
        { value: '2.2%', label: 'Customers who ever came back', tone: 'bad' },
      ],
      ratings: [
        { label: 'On time', value: 4.3, tone: 'good' },
        { label: 'Late, reviewed after delivery', value: 3.5, tone: 'warn' },
        { label: '8+ days late', value: 1.7, tone: 'bad' },
      ],
      steps: [
        {
          week: 'Week 1',
          title: 'Clean & model',
          items: [
            'Turned 9 messy, linked tables into a star schema: 2 fact tables and 4 dimensions.',
            'Found the customer ID changes with every order; the real key showed 96,096 actual customers.',
            '14 automated checks so no row is lost and revenue reconciles to the cent.',
          ],
        },
        {
          week: 'Week 2',
          title: 'Analyse',
          items: [
            'A monthly KPI layer in SQL, with written definitions for every metric.',
            'Cohort retention for 12 months and RFM segmentation of 95k customers into 7 groups.',
            'Hypothesis tests (Mann-Whitney U, chi-square), so findings are tested, not eyeballed.',
          ],
        },
        {
          week: 'Week 2.1',
          title: 'Try to break it',
          items: [
            'Ran 7 checks designed to break my own conclusions.',
            'Checked same-day split orders, equal observation windows, cohort timing and when reviews were written.',
            'Two findings were revised in public; the delivery story got stronger.',
          ],
        },
        {
          week: 'Week 3',
          title: 'Live dashboard',
          items: [
            'An interactive Streamlit dashboard anyone can click through.',
            'Filters by month, state and product category; ratings by delivery timing.',
            'Every number uses the same rules as the quality-checked notebooks.',
          ],
        },
        {
          week: 'Week 4',
          title: 'Executive report',
          items: [
            'First time in Power BI: the Python star schema connected with 5 relationships.',
            '20+ DAX measures across 4 pages: Overview, Delivery & reviews, Customers, Recommendations.',
            'Caught a DAX blank-counting bug (77% vs 74%) by checking every number against the notebooks.',
          ],
        },
      ],
      revised: [
        {
          was: 'Repeat buyers come back within 28 days.',
          now: '28% of “repeat customers” had split one trip into several orders. Counting real return visits, the typical wait is 74 days.',
        },
        {
          was: 'A late first order makes customers less likely to return.',
          now: 'Late orders cluster in certain months. Comparing customers who joined at the same time, the effect isn’t statistically significant.',
        },
      ],
      recommendations: [
        {
          value: '4.3★ → <2★',
          title: 'Set honest delivery dates by region',
          body: 'Late parcels drop ratings from about 4.3 stars to under 2.',
        },
        {
          value: '74%',
          title: 'Ask for reviews after delivery',
          body: 'Most late-order reviews were written before the parcel arrived.',
        },
        {
          value: '2.2%',
          title: 'Build a second-purchase programme',
          body: 'Almost nobody comes back, so the next sale is the biggest opportunity.',
        },
        {
          value: '62.5%',
          title: 'Protect delivery in SP, RJ and MG',
          body: 'Three states bring in most of the revenue.',
        },
      ],
    },
  },
  {
    slug: 'korrect-cars',
    title: 'Korrect Cars',
    pillars: ['ventures', 'bd'],
    summary:
      'A car marketplace built for Lagos buyers: inspected cars, Pay Small Small over 6 to 48 months, and car-for-car swaps. Live at korrectcars.com.',
    cover: null,
    mark: 'Buy. Sell. Swap.',
    stack: ['Node.js', 'Express 5', 'React', 'TypeScript', 'MySQL', 'Docker', 'Playwright', '88 API tests'],
    links: { live: 'https://www.korrectcars.com', repo: 'https://github.com/shykeys-data/korrectcars-app' },
    featured: true,
    sortOrder: 20,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
  {
    slug: 'growth-without-reach',
    title: 'Growth Without Reach',
    pillars: ['data'],
    summary:
      'Five African economies, 2020 to 2024, on World Bank open data: a LinkedIn series and a free digital book.',
    cover: null,
    mark: '5 economies',
    stack: ['Python', 'World Bank data'],
    links: { book: BOOK },
    featured: true,
    sortOrder: 30,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
  {
    slug: 'exchange-community',
    title: 'Crypto communities in Africa',
    pillars: ['community', 'bd'],
    summary:
      'Zero to 25,000+ at a global exchange in under a year, 20,000+ at Gate.io, and over 9,000 members turned into active traders through live classes.',
    cover: null,
    mark: '45,000+',
    stack: ['Telegram', 'X Spaces', 'KOLs'],
    links: {},
    featured: false,
    sortOrder: 40,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
  {
    slug: 'telegram-safety-bot',
    title: 'Telegram Safety Bot',
    pillars: ['community', 'ventures'],
    summary:
      'Replaced paid moderation tools with a free custom bot that keeps a 25,000-member exchange community clear of spam and fake followers.',
    cover: null,
    mark: 'Safety Bot',
    stack: ['Python', 'Telegram'],
    links: {},
    featured: false,
    sortOrder: 50,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
  {
    slug: 'ibm-data-analyst-capstone',
    title: 'IBM Data Analyst Capstone',
    pillars: ['data'],
    summary:
      'The 2024 Stack Overflow survey, 65,437 developers: JavaScript leads job postings and PostgreSQL keeps growing.',
    cover: null,
    mark: 'Dev survey',
    stack: ['Python', 'Cognos'],
    links: { repo: 'https://github.com/shykeys-data/ibm-data-analyst-capstone' },
    featured: false,
    sortOrder: 60,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
  {
    slug: 'ratedesk',
    title: 'RateDesk',
    pillars: ['ventures'],
    summary:
      'A bureau de change rate-comparison and booking platform for Nigerians, with clearly labelled indicative rates. In development.',
    cover: null,
    mark: '₦ ⇄ $',
    stack: ['MERN', 'Fintech'],
    links: {},
    featured: false,
    sortOrder: 70,
    status: 'published',
    hidden: false,
    caseStudy: null,
  },
];
