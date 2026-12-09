# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Contact form email

The browser posts to `/api/contact`. In local development and preview, Vite
provides that endpoint; on Vercel, `api/contact.js` runs as a Node function.
The server sends to the portfolio inbox and sets Reply-To to the visitor.

1. Copy `.env.example` to `.env.local` if it does not exist. Set
   `EMAIL_PASS` to a fresh Google app password for `EMAIL_USER`.
2. Start or restart `npm run dev`. Never put app passwords in the frontend,
   a `VITE_*` variable, version control or chat.
3. For Vercel, add these four server-side variables in Project Settings and
   redeploy. Do not upload `.env.local`.

The endpoint validates and caps input, uses a bot-trap field and applies
best-effort per-instance rate limits. If abuse increases, configure platform
rate limiting before raising the local thresholds.
