---
description: Ultimate Frontend Performance Optimization Guidelines
name: frontend-performance
---

# Frontend Performance Skill

## Core Philosophy
Deliver lightning-fast web applications with high Core Web Vitals.

## Best Practices
1. **Asset Optimization**:
   - Serve images in Next-Gen formats (WebP/AVIF).
   - Use dynamic `next/image` or responsive `srcset` to scale media.
2. **Code Splitting**:
   - Lazily load heavy, below-the-fold components using `next/dynamic` or `React.lazy`.
3. **Memoization & Rendering**:
   - Use `useMemo` and `useCallback` appropriately to prevent unnecessary React re-renders.
   - Separate state so one input change doesn't re-render an entire page.
4. **Third-Party Scripting**:
   - Delay loading non-critical third party scripts (e.g., analytics) utilizing `next/script` strategies like `lazyOnload` or `worker`.
5. **Caching Edge Delivery**:
   - Serve static static assets from CDNs. Use ISR/SSG where possible instead of pure SSR.
