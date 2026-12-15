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
    files: ['src/app/App.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...uiRules,
        {
          selector:
            'JSXOpeningElement[name.name="Route"]:not(:has(JSXAttribute[name.name="path"][value.value=/^(\\/|\\/settings|\\/dev\\/design-system|\\*)$/])):not(:has(JSXAttribute[name.name="path"][value.expression.callee.name="toolPath"]))',
          message: 'Tool paths must come from the registry.',
        },
        {
          selector:
            'JSXOpeningElement[name.name="Route"]:has(JSXAttribute[name.name="path"][value.expression.callee.name="toolPath"]):not(:has(JSXAttribute[name.name="element"][value.expression.openingElement.name.name="ToolScaffold"]))',
          message: 'Tool routes must render ToolScaffold.',
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    linterOptions: { noInlineConfig: true },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react-router*',
                'react-dom',
                'react-dom/**',
                'react-aria*',
                '@react-aria/**',
                '**/app/**',
                '**/styles/**',
                '**/dev/*.css',
              ],
              message: 'Use the registry and Sinyuk UI.',
            },
            {
              group: ['**/components/**'],
              importNames: [
                'ToolModes',
                'ToolbarSlot',
                'WorkspaceHeader',
                'PageHeader',
                'Segments',
                'Command',
              ],
              message: 'Use the public tool controls and registered modes.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...uiRules,
        {
          selector:
            'JSXOpeningElement[name.name=/^(Input|WorkspaceCommand|Button|Select|Checkbox|ModeSelector|Slider|Field|Photo)$/] > JSXAttribute[name.name=/^(className|style)$/], ImportExpression[source.value=/^(react-router|react-aria|react-dom)/], CallExpression[callee.name="createElement"][arguments.0.value=/^(button|input|header|main|nav|dialog|select)$/]',
          message: 'Use the public control variants without overriding presentation.',
        },
        {
          selector:
            'JSXOpeningElement[name.name=/^(main|nav|header|h1|style|button|input|textarea|select|details|summary|fieldset|legend|Route|Routes)$/], JSXAttribute[name.name=/^(data-tool|data-layout|data-mode-selector|dangerouslySetInnerHTML)$/]',
          message: 'Use ToolScaffold and shared controls.',
        },
        {
          selector:
            'JSXAttribute[name.name="role"][value.value=/^(button|tab|tablist|navigation|main|banner|slider|checkbox|switch|menu|combobox)$/], JSXOpeningElement[name.name=/^[a-z]/] > JSXAttribute[name.name="onClick"]',
          message: 'Use semantic controls from Sinyuk UI.',
        },
        {
          selector:
            'JSXAttribute[name.name="className"] > Literal[value=/(^| )(back|tool-body|tool-main|workspace-main|sidebar|modes|meter-layout|instrument|parameters|result|fixed|sticky|overflow-auto|h-screen|max-w-\\S+)( |$)/], JSXAttribute[name.name="style"] Property[key.name=/^(position|overflow|width|maxWidth|height|margin|padding|zIndex)$/]',
          message: 'Keep shell sizing, spacing and scrolling in the scaffold.',
        },
        {
          selector:
            'MemberExpression[object.name="document"][property.name=/^(body|head|documentElement|querySelector|querySelectorAll|getElementById)$/], MemberExpression[object.name="window"][property.name=/^(scrollTo|scrollBy|history)$/]',
          message: 'Feature code must not manipulate the shell.',
        },
        {
          selector:
            'JSXOpeningElement[name.name="dialog"], JSXAttribute[name.name="role"][value.value="dialog"], JSXAttribute[name.name="popover"]',
          message: 'Use AdaptivePanel from components/patterns/workspace for tool panels.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/App.tsx', 'src/features/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...uiRules,
        {
          selector:
            'ImportDeclaration[source.value="react-router"] > ImportSpecifier[imported.name=/^(Routes|Route|RouterProvider|createBrowserRouter|useRoutes|createRoutesFromElements)$/], JSXOpeningElement[name.name=/^(Route|Routes)$/]',
          message: 'Only AppScaffold declares routes.',
        },
      ],
    },
  },
]
