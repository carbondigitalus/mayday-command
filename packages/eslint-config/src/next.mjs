// NPM Modules
import typescriptEslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import nextVitals from 'eslint-config-next/core-web-vitals';
import prettierConfig from 'eslint-config-prettier';
import prettier from 'eslint-plugin-prettier';

// Custom Modules
import { baseConfig } from './base.mjs';

export const nextJSConfig = (tsconfigRootDir) => [
    ...baseConfig,
    ...nextVitals,
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                ecmaFeatures: { jsx: true },
                project: ['./tsconfig.json'],
                tsconfigRootDir,
                sourceType: 'module'
            },
            globals: {
                node: true
            }
        },
        plugins: {
            '@typescript-eslint': typescriptEslint,
            prettier
        },
        rules: {
            ...typescriptEslint.configs.recommended.rules,
            ...prettierConfig.rules,
            '@next/next/no-img-element': 'off',
            '@typescript-eslint/ban-ts-comment': 'off',
            '@typescript-eslint/interface-name-prefix': 'off',
            '@typescript-eslint/explicit-function-return-type': 'off',
            '@typescript-eslint/explicit-module-boundary-types': 'off',
            '@typescript-eslint/no-explicit-any': 'off',
            'jsx-a11y/anchor-has-content': 'error',
            'jsx-a11y/anchor-is-valid': 'error',
            'jsx-a11y/autocomplete-valid': 'error',
            'jsx-a11y/click-events-have-key-events': 'error',
            'jsx-a11y/control-has-associated-label': 'error',
            'jsx-a11y/heading-has-content': 'error',
            'jsx-a11y/iframe-has-title': 'error',
            'jsx-a11y/img-redundant-alt': 'error',
            'jsx-a11y/interactive-supports-focus': 'error',
            'jsx-a11y/label-has-associated-control': 'error',
            'jsx-a11y/media-has-caption': 'error',
            'jsx-a11y/mouse-events-have-key-events': 'error',
            'jsx-a11y/no-autofocus': 'error',
            'jsx-a11y/no-noninteractive-element-interactions': 'error',
            'jsx-a11y/no-noninteractive-tabindex': 'error',
            'jsx-a11y/no-redundant-roles': 'error',
            'jsx-a11y/no-static-element-interactions': 'error',
            'jsx-a11y/scope': 'error',
            'jsx-a11y/tabindex-no-positive': 'error',
            'prettier/prettier': 'error',
            'react/prop-types': 'off',
            'react/react-in-jsx-scope': 'off'
        }
    }
];
