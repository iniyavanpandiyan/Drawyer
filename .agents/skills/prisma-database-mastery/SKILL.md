---
description: Advanced database schema design, migrations, and optimization using Prisma ORM.
name: prisma-database-mastery
---

# Prisma Database Mastery Skill

## Core Philosophy
Ensure atomic, fast, and cleanly modeled database interactions using Prisma. Schema first, type-safety always.

## Guidelines
1. **Schema Design**:
   - Always define clear relations (`@relation`).
   - Use `uuid` or `cuid` for primary keys instead of auto-incrementing integers for distributed systems or APIs to prevent enumeration attacks.
   - Utilize `@map` to name database columns/tables according to database conventions (e.g., snake_case) while keeping the Prisma client in camelCase.
2. **Performance**:
   - Be wary of the N+1 problem. Always `include` related records instead of making separate queries in a loop.
   - Use `select` to specify only the fields you actually need to reduce memory usage and network overhead.
3. **Migrations**:
   - Do not manually edit the database schema. Always use `npx prisma migrate dev` during development to keep the schema aligned.
   - For simple prototyping without migrations, use `npx prisma db push`.
4. **Error Handling**:
   - Handle unique constraint errors gracefully (Prisma code `P2002`) and return a unified error message to the client.
5. **Transactions**:
   - Wrap multiple dependent queries within `$transaction` so they either all succeed or all fail sequentially.
