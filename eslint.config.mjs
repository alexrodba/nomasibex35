import eslintReact from '@eslint-react/eslint-plugin'
import eslint from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

// ESLint is the only formatter for JavaScript: Stylistic holds the rules that
// Prettier used to apply, so there is no second tool to disagree with it.
export default defineConfig([
  // .claude/ can hold other worktrees, each with its own copy of the source.
  globalIgnores([
    '.claude/',
    '.cache/',
    'public/',
    'playwright-report/',
    'test-results/',
  ]),
  eslint.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    extends: [
      stylistic.configs.customize({
        indent: 2,
        quotes: 'single',
        semi: false,
        arrowParens: true,
        braceStyle: '1tbs',
        quoteProps: 'as-needed',
        jsx: true,
      }),
    ],
    rules: {
      // Layouts this code uses on purpose, the ones Prettier produced.
      '@stylistic/comma-dangle': ['error', {
        arrays: 'always-multiline',
        objects: 'always-multiline',
        imports: 'always-multiline',
        exports: 'always-multiline',
        functions: 'never',
      }],
      '@stylistic/operator-linebreak': ['error', 'after', {
        overrides: { '?': 'before', ':': 'before' },
      }],
      '@stylistic/quotes': ['error', 'single', {
        avoidEscape: true,
        allowTemplateLiterals: 'always',
      }],
      '@stylistic/jsx-curly-newline': 'off',
      '@stylistic/jsx-one-expression-per-line': 'off',
      '@stylistic/list-style': 'off',
      '@stylistic/multiline-ternary': 'off',
      'no-warning-comments': 'error',
    },
  },
  {
    files: ['src/**/*.js', 'gatsby-browser.js', 'gatsby-ssr.js'],
    extends: [
      eslintReact.configs.recommended,
      reactHooks.configs.flat.recommended,
      jsxA11y.configs.recommended,
    ],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      // Gatsby replaces process.env.GATSBY_* at build time.
      globals: { ...globals.browser, process: 'readonly' },
    },
  },
  {
    files: ['gatsby-config.js', 'gatsby-node.js', 'scripts/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['static/sw.js'],
    languageOptions: { sourceType: 'script', globals: globals.serviceworker },
  },
  {
    // Browser tests run callbacks inside the page, so they use both sets.
    files: ['tests/**/*.js', 'playwright*.config.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // The current source breaks these. They become errors once it is fixed.
    files: ['**/*.js'],
    rules: {
      '@stylistic/indent-binary-ops': ['warn', 2],
      // The classic JSX runtime needs React in scope.
      'no-unused-vars': ['warn', { varsIgnorePattern: '^React$' }],
    },
  },
  {
    files: ['src/**/*.js'],
    rules: {
      '@eslint-react/dom-no-dangerously-set-innerhtml': 'warn',
      '@eslint-react/set-state-in-effect': 'warn',
      '@eslint-react/use-state': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
