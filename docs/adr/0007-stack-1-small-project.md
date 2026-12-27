# ADR-0007: Playbook stack 1, in its small-project form

**Status:** Accepted, 27 Dec 2026

## Context

New projects follow a stack playbook. Stack 1 is React + NestJS + MySQL, with Express for small projects. This
site has one admin, six tables and eighteen API endpoints, and was live before the playbook was written.

## Decision

Keep the code and use the small-project form of stack 1. Where the playbook's tools differ, keep ours:

| Playbook                            | Here                                                   | Why                                             |
| ----------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| NestJS                              | Express 5                                              | Few endpoints, one developer                    |
| `apps/server`, `apps/web`, packages | One package with `src/server`, `src/web`, `src/shared` | One app is built and deployed                   |
| Kysely                              | mysql2 with `?` placeholders                           | Few queries; a rewrite adds risk and no feature |
| Types generated from OpenAPI        | Zod rules shared by both sides                         | The same rule checks the form and the API       |

## Consequences

- `docs/openapi.yaml` is written by hand, so `test/contract.test.ts` fails when it and the routes differ.
- Move to NestJS if the site gains customer accounts or several developers.
