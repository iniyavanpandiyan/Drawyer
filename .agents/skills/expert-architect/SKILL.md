---
description: Advanced Software Architecture & Clean Code Principles
name: expert-architect
---

# Expert Architect Skill

## Core Philosophy
Build scalable, modular, and testable codebases by enforcing separation of concerns, SOLID principles, and clear dependency management.

## Guidelines
1. **Domain-Driven Design**:
   - Organize code by feature/domain rather than by technical role (e.g., group all auth files together rather than separating controllers and models universally).
2. **State Management**:
   - For React apps, use local state for component-specific UI, and global state (e.g., Zustand, Jotai) only for shared application data.
3. **Data Fetching & Caching**:
   - Abstract API calls behind service layers or custom hooks (like React Query or SWR). Never write raw fetch logic directly in UI components.
4. **Error Handling & Logging**:
   - Implement global error boundaries.
   - Use standardized structures for backend API errors.
5. **Testing & Reliability**:
   - Write tests for core business logic, ignoring trivial UI styling wrappers unless specifically interacting with critical hooks.
