---
description: Advanced guidelines for building robust Node.js/Fastify REST APIs
name: backend-api-design
---

# Backend API Design Skill

## Core Philosophy
Build fast, reliable, and secure backend APIs with clean routing, validation, and standardized error handling.

## Guidelines
1. **Framework Choice**: Prefer Fastify for high-performance Node.js APIs unless Express/NestJS is specifically required.
2. **Schema Validation**:
   - Use JSON Schema (via TypeBox or Zod) to validate all incoming requests (body, querystring, params).
   - Fastify provides built-in schema validation which significantly speeds up routing; always utilize it.
3. **Controller Pattern**:
   - Separate route definitions from business logic. Have your routes call controller/service functions.
4. **Error Handling**:
   - Never throw raw errors to the client. Use a global error handler to format errors consistently (e.g., `{ error: "Not Found", message: "User not found", statusCode: 404 }`).
5. **Async/Await**:
   - Strictly use `async/await`. Avoid `.then()/.catch()` chains for better readability.
6. **Logging**:
   - Use a structured logger like Pino. Log incoming requests, errors, and critical business events, but redact sensitive information (passwords, tokens).
