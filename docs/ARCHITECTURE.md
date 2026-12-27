# Architecture

Stack 1 of the project playbook, React + Node + MySQL, in its small-project form: Express instead of NestJS
([ADR-0007](adr/0007-stack-1-small-project.md)).

```mermaid
graph TD
    Visitor["Visitor or search engine"] --> CF["Cloudflare"]
    CF --> App
    subgraph Host["Server"]
        App["Node.js app: Express + React rendered on the server"]
        DB[("MySQL")]
        Files["backups/ (encrypted, 14 days)"]
        App --> DB
        App -->|daily| Files
    end
    App -->|new messages| Mail["Email (Resend)"]
    App -->|new messages, errors, content backup| TG["Telegram"]
    GH["GitHub: tests, then deploy branch"] -->|server pulls every 5 minutes| Host
```

## How a request is answered

1. Express adds the security headers and the rate limit, then finds the route.
2. Page routes take the content from a 30-second copy in memory (last good copy if the database fails) and
   render the page to full HTML. The browser then makes it interactive.
3. API routes check the input with the shared Zod rules, call a service, and the service talks to MySQL.

## Where things live

| Part                   | Folder                        | Rule                                          |
| ---------------------- | ----------------------------- | --------------------------------------------- |
| Shared rules and types | `src/shared`                  | The only code both sides import               |
| Routes                 | `src/server/routes`           | Check input, call a service, shape the answer |
| Services               | `src/server/services`         | All SQL and outside calls                     |
| Database structure     | `src/server/db/migrations.ts` | Add a migration, never edit one               |
| Pages                  | `src/web`                     | No database or keys here                      |
| API contract           | `docs/openapi.yaml`           | A test fails if it and the routes differ      |
