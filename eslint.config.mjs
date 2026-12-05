import js from '@eslint/js';
import globals from 'globals';

/*
 * Lint of the theme's scripts and of the build and test tooling (ESLint's recommended rules: unused variables and
 * imports, undefined names, unreachable code ...). assets/js/admin/ holds the core's controllers as the core has them
 * (compared with reference/js/ and taken over unchanged), so it is left out.
 */
export default [
    {
        ignores: ['public/', 'vendor/', 'node_modules/', 'reference/', 'test-results/', 'tests/App/', 'assets/js/admin/'],
    },
    js.configs.recommended,
    {
        files: ['assets/js/**/*.js'],
        languageOptions: { globals: globals.browser },
    },
    {
        // Node scripts; the callbacks of page.evaluate() in the browser tests run in the browser
        files: ['**/*.mjs'],
        languageOptions: { globals: { ...globals.node, ...globals.browser } },
    },
];
