import type { Db } from './pool.ts';

/**
 * Schema changes, applied in order and recorded in schema_migrations.
 * Never edit a migration that has run anywhere; add a new one instead.
 * Each entry is a list of single statements (multi-statement queries are disabled).
 */
export const MIGRATIONS: { id: string; statements: string[] }[] = [
  {
    id: '001_init',
    statements: [
      `CREATE TABLE IF NOT EXISTS profile (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        data JSON NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT profile_single_row CHECK (id = 1)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS projects (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(80) NOT NULL,
        title VARCHAR(120) NOT NULL,
        pillars JSON NOT NULL,
        summary VARCHAR(280) NOT NULL,
        cover JSON NULL,
        mark VARCHAR(40) NOT NULL DEFAULT '',
        stack JSON NOT NULL,
        links JSON NOT NULL,
        featured TINYINT(1) NOT NULL DEFAULT 0,
        sort_order INT NOT NULL DEFAULT 100,
        status ENUM('draft','published') NOT NULL DEFAULT 'draft',
        hidden TINYINT(1) NOT NULL DEFAULT 0,
        source ENUM('manual','github') NOT NULL DEFAULT 'manual',
        repo_id BIGINT UNSIGNED NULL,
        repo JSON NULL,
        case_study JSON NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY projects_slug (slug),
        UNIQUE KEY projects_repo_id (repo_id),
        KEY projects_listing (status, hidden, sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS project_slug_history (
        old_slug VARCHAR(80) NOT NULL PRIMARY KEY,
        project_id INT UNSIGNED NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT slug_history_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS messages (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        email VARCHAR(254) NOT NULL,
        intent ENUM('partner','hire','collab','hi') NOT NULL,
        body TEXT NOT NULL,
        source ENUM('form','chat') NOT NULL DEFAULT 'form',
        status ENUM('new','replied','archived') NOT NULL DEFAULT 'new',
        notify_email ENUM('pending','sent','failed','off') NOT NULL DEFAULT 'pending',
        notify_whatsapp ENUM('pending','sent','failed','off') NOT NULL DEFAULT 'pending',
        notify_error VARCHAR(500) NULL,
        ip_hash CHAR(64) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY messages_inbox (status, created_at),
        KEY messages_rate (ip_hash, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS admins (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(254) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        totp_secret_enc VARCHAR(255) NULL,
        totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
        failed_logins INT UNSIGNED NOT NULL DEFAULT 0,
        locked_until TIMESTAMP NULL,
        session_version INT UNSIGNED NOT NULL DEFAULT 1,
        last_login_at TIMESTAMP NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY admins_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS settings (
        k VARCHAR(64) NOT NULL PRIMARY KEY,
        v JSON NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
  {
    // Public contact address moves to the domain. Only changes it if it is still the old one.
    id: '002_public_email',
    statements: [
      `UPDATE profile SET data = JSON_SET(data, '$.links.email', 'hello@meetoluwaseyi.com')
       WHERE JSON_UNQUOTE(JSON_EXTRACT(data, '$.links.email')) = 'shykeys@gmail.com'`,
    ],
  },
  {
    id: '003_telegram_alerts',
    statements: [
      `ALTER TABLE messages ADD COLUMN notify_telegram ENUM('pending','sent','failed','off') NOT NULL DEFAULT 'off' AFTER notify_whatsapp`,
    ],
  },
  {
    // The inbox pages newest-first by id, filtered by status: index (status, id) matches that exactly.
    id: '004_inbox_index',
    statements: [
      'ALTER TABLE messages ADD KEY messages_by_status (status, id)',
      'ALTER TABLE messages DROP KEY messages_inbox',
    ],
  },
  {
    // Oluwaseyi keeps his current employer off the public site. The launch copy is rewritten in place;
    // the final two replacements catch any mention added later in admin. Text REPLACE keeps the JSON
    // valid (the new words have no quotes) and works on MySQL 8 and MariaDB alike.
    id: '005_employer_private',
    statements: [
      `UPDATE profile SET data = ${replaceAll('data', [
        ['I run the WEEX Africa community,', 'I run the Africa community for a global crypto exchange,'],
        ['WEEX · Remote', 'Global crypto exchange · Remote'],
        ['WEEX members, from zero in under a year', 'exchange community members, from zero in under a year'],
        ['Opens the WEEX Africa chat every morning.', 'Opens the community chat every morning.'],
        ['Running the WEEX Africa community', 'Running a crypto exchange’s Africa community'],
        ['weex-community', 'exchange-community'],
        ['weex-safety-bot', 'telegram-safety-bot'],
        ['WEEX Africa', 'the exchange community'],
        ['WEEX', 'a global crypto exchange'],
      ])} WHERE id = 1`,
      `UPDATE projects SET slug = 'exchange-community', title = 'Crypto communities in Africa',
         summary = 'Zero to 25,000+ at a global exchange in under a year, 20,000+ at Gate.io, and over 9,000 members turned into active traders through live classes.'
       WHERE slug = 'weex-community'`,
      `UPDATE projects SET slug = 'telegram-safety-bot', title = 'Telegram Safety Bot',
         summary = 'Replaced paid moderation tools with a free custom bot that keeps a 25,000-member exchange community clear of spam and fake followers.'
       WHERE slug = 'weex-safety-bot'`,
      `UPDATE projects SET title = ${replaceAll('title', [['WEEX', 'a global exchange']])},
         summary = ${replaceAll('summary', [['WEEX', 'a global exchange']])}
       WHERE title LIKE '%WEEX%' OR summary LIKE '%WEEX%'`,
    ],
  },
  {
    // One bio line, word for word the same on the site, LinkedIn, GitHub and X, so search engines and
    // AI assistants see one consistent person. Only the launch wording is replaced; an edit made in
    // admin is left alone.
    id: '006_one_line_bio',
    statements: [
      `UPDATE profile SET data = ${replaceAll('data', [
        [
          'Community manager, business developer and data analyst. Building for the web since 2014.',
          'Full-stack developer, Web3 community and BD lead, and data analyst in Lagos, Nigeria. Building for the web since 2014.',
        ],
      ])} WHERE id = 1`,
    ],
  },
  {
    // Recruiters scan project cards for the stack and the testing behind it. Only the launch list is
    // replaced, so a stack edited in admin is left alone.
    id: '007_korrect_cars_stack',
    statements: [
      `UPDATE projects
         SET stack = JSON_ARRAY('Node.js', 'Express 5', 'React', 'TypeScript', 'MySQL', 'Docker', 'Playwright', '88 API tests')
       WHERE slug = 'korrect-cars' AND JSON_LENGTH(stack) = 3`,
    ],
  },
  {
    // December 2026 CV refresh: the Korrect Cars suite now runs 96 API tests, the Safety Bot card says it
    // was built and submitted (not running live), and Korrect Jobs gets its own card. Only launch wording
    // is replaced, so anything edited in admin is left alone; the new card is added once, and only to a
    // database that already has launch content (a fresh one gets it from the seed).
    id: '008_dec_2026_projects',
    statements: [
      `UPDATE projects
         SET stack = JSON_ARRAY('Node.js', 'Express 5', 'React', 'TypeScript', 'MySQL', 'Docker', 'Playwright', '96 API tests')
       WHERE slug = 'korrect-cars' AND JSON_CONTAINS(stack, '"88 API tests"')`,
      `UPDATE projects
         SET summary = 'A free custom moderation bot, built to keep a 25,000-member exchange community clear of spam and fake followers without paid tools. Submitted for deployment.'
       WHERE slug = 'telegram-safety-bot'
         AND summary = 'Replaced paid moderation tools with a free custom bot that keeps a 25,000-member exchange community clear of spam and fake followers.'`,
      `INSERT INTO projects (slug, title, pillars, summary, cover, mark, stack, links, featured, sort_order, status, hidden, case_study)
       SELECT 'korrect-jobs', 'Korrect Jobs', JSON_ARRAY('ventures'),
         'Remote and local jobs open to applicants across Africa, imported from 10 sources and screened for scams. Every job shows which African countries can apply. Live at korrectjobs.com.',
         NULL, 'Jobs for Africa',
         JSON_ARRAY('NestJS', 'React Router', 'TypeScript', 'MySQL', 'Kysely', 'Playwright'),
         JSON_OBJECT('live', 'https://korrectjobs.com', 'repo', 'https://github.com/shykeys-data/kjobs'),
         1, 25, 'published', 0, NULL
       FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'korrect-jobs')
         AND EXISTS (SELECT 1 FROM projects WHERE slug = 'korrect-cars')`,
    ],
  },
  {
    // This website and the DrFix store get their own cards on the Work page. Each is added once, and only to a
    // database that already has launch content (a fresh one gets them from the seed).
    id: '009_site_and_drfix_cards',
    statements: [
      `INSERT INTO projects (slug, title, pillars, summary, cover, mark, stack, links, featured, sort_order, status, hidden, case_study)
       SELECT 'meetoluwaseyi-com', 'meetoluwaseyi.com', JSON_ARRAY('ventures'),
         'This website: server-rendered React with an Express API and MySQL, in two moods on one address. Every release is tested first and rolled back if a health check fails.',
         NULL, 'Two moods',
         JSON_ARRAY('React 19', 'TypeScript', 'Express 5', 'MySQL', 'Vite', 'Playwright'),
         JSON_OBJECT('live', 'https://www.meetoluwaseyi.com', 'repo', 'https://github.com/shykeys-data/meetoluwaseyi'),
         0, 45, 'published', 0, NULL
       FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'meetoluwaseyi-com')
         AND EXISTS (SELECT 1 FROM projects WHERE slug = 'korrect-cars')`,
      `INSERT INTO projects (slug, title, pillars, summary, cover, mark, stack, links, featured, sort_order, status, hidden, case_study)
       SELECT 'drfix', 'DrFix', JSON_ARRAY('ventures'),
         'An online store and back office for a Lagos gadget retailer: Paystack payments, prices checked on the server, a stock ledger and staff roles. Client project, in staging.',
         NULL, 'Gadgets, sorted',
         JSON_ARRAY('React', 'Node.js', 'Express', 'MySQL', 'Paystack'),
         JSON_OBJECT('repo', 'https://github.com/shykeys-data/drfix-web'),
         0, 47, 'published', 0, NULL
       FROM DUAL
       WHERE NOT EXISTS (SELECT 1 FROM projects WHERE slug = 'drfix')
         AND EXISTS (SELECT 1 FROM projects WHERE slug = 'korrect-cars')`,
    ],
  },
  {
    // A sign-in code works once: remember the 30-second step of the last one that was accepted.
    id: '010_totp_single_use',
    statements: [
      'ALTER TABLE admins ADD COLUMN totp_last_step BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER totp_enabled',
    ],
  },
];

/** Nested REPLACE() calls for a text migration. Values are fixed strings written here, never user input. */
function replaceAll(column: string, pairs: [string, string][]): string {
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
  return pairs.reduce((expr, [from, to]) => `REPLACE(${expr}, ${q(from)}, ${q(to)})`, column);
}

export async function migrate(db: Db, log: (msg: string) => void = console.log): Promise<string[]> {
  await db.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(100) NOT NULL PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  );
  const [rows] = await db.query('SELECT id FROM schema_migrations');
  const done = new Set((rows as { id: string }[]).map((r) => r.id));
  const applied: string[] = [];
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    for (const sql of m.statements) await db.query(sql);
    await db.execute('INSERT INTO schema_migrations (id) VALUES (?)', [m.id]);
    log(`applied ${m.id}`);
    applied.push(m.id);
  }
  return applied;
}
