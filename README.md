# DeCode Studio

Personal portfolio and independent studio website for Eloisa Kompier.

DeCode presents selected professional work and studio services spanning UX/UI reviews, AI-assisted prototyping, and front-end development.

Built with React, TypeScript, and Vite.

## Adding a project

Each project has its own folder with one JSON file per language in `src/content/projects/`. To add a project:

1. Create `src/content/projects/<slug>/`.
2. Copy `src/content/project-template.json` to `<slug>/en.json`, then translate the project content into `nl.json`, `pt.json`, `es.json`, and `it.json`.
3. Keep the same `slug` and `number` in each language file. Translate all visible content, including image alt text and captions.
4. Put shared project images in `public/projects/<slug>/` and update each `src` path (for example, `/projects/<slug>/cover.webp`).
5. Add localized service package text to the matching file in `src/content/services/` when needed.

The app discovers locale and project JSON automatically; no imports are needed when adding a project or locale file. Shared interface labels live in `src/content/locales/`. Reusable project components live in `src/components/`.

Choose a language from the site dropdown. English uses `/`; Dutch, Portuguese, Spanish, and Italian use `/nl/`, `/pt/`, `/es/`, and `/it/`. The URL preserves the current project hash when switching language.

Only include verified outcomes. Evidence, reflection, cover images, and other sections are optional; remove fields that do not apply. If a translation file is missing, the project will not appear in that language, so add all five files before publishing.

## Vite Template Notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
