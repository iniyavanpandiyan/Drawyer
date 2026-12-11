---
description: scaffold a high-quality Next.js web application
---
# Scaffold Next.js Web App

1. Initialize Next.js app with Tailwind CSS, TypeScript, and App Router.
// turbo
```bash
npx create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm -y
```

2. Install critical UI libraries: Lucide React for icons, Framer Motion for animations.
// turbo
```bash
npm install lucide-react framer-motion clsx tailwind-merge
```

3. Ensure `globals.css` or `index.css` is set up with HSL/HSB variables for premium aesthetics.

4. Establish folder structure:
- `src/components/ui` for base elements
- `src/components/layout` for headers/footers
- `src/lib/utils.ts` for cn() merging functions

5. Start the development server.
// turbo
```bash
npm run dev
```
