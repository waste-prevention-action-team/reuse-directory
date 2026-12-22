import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

export default [
    { ignores: ['build/', 'docs/'] },
    js.configs.recommended,
    reactHooks.configs.flat.recommended,
    {
        files: ['**/*.{js,jsx}'],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } }
        },
        rules: {
            // Core ESLint does not see JSX usage of components.
            'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }]
        }
    }
]
