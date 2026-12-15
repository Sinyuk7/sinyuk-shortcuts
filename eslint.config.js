import js from '@eslint/js'
import ts from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'
const uiRules = [
  {
    selector: 'JSXText[value=/[A-Za-z一-龥]/]:not([value=/^\\s*(Sinyuk Shortcuts|v)\\s*$/])',
    message: 'Use a localized message for visible text.',
  },
  {
    selector:
      'JSXAttribute[name.name=/^(aria-label|aria-description|title|alt|placeholder|label)$/] > Literal[value=/.+/]',
    message: 'Localize visible and accessible labels.',
  },
  {
    selector: 'JSXAttribute[name.name="className"] > Literal[value=/#[a-fA-F0-9]{3,8}/]',
    message: 'Use semantic tokens for UI colors. Keep measurement colors in domain code.',
  },
]

export default [
  { ignores: ['dist/**', '.wrangler/**', 'output/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  hooks.configs.flat.recommended,
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/platform/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['**/features/**', '**/dev/**'] }] },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...uiRules],
    },
  },
  {
    files: ['src/features/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-router',
              importNames: [
                'BrowserRouter',
                'RouterProvider',
                'Routes',
                'Route',
                'createBrowserRouter',
              ],
              message:
                'Register tool destinations in src/app/registry.ts and keep routing in the shell.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...uiRules,
        {
          selector:
            'JSXOpeningElement[name.name="dialog"], JSXAttribute[name.name="role"][value.value="dialog"], JSXAttribute[name.name="popover"]',
          message: 'Use AdaptivePanel from components/patterns/workspace for tool panels.',
        },
      ],
    },
  },
]
