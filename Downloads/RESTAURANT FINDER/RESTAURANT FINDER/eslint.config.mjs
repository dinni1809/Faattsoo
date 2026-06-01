import js from '@eslint/js';
import nx from '@nx/eslint-plugin';
import tseslint from 'typescript-eslint';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    plugins: { '@nx': nx },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          allow: [],
          depConstraints: [
            { sourceTag: 'scope:web', onlyDependOnLibsWithTags: ['scope:shared', 'scope:ui', 'scope:data'] },
            { sourceTag: 'scope:ui', onlyDependOnLibsWithTags: ['scope:shared'] },
            { sourceTag: 'scope:data', onlyDependOnLibsWithTags: ['scope:shared'] },
            { sourceTag: 'scope:shared', onlyDependOnLibsWithTags: ['scope:shared'] }
          ]
        }
      ]
    }
  },
  {
    ignores: ['.next/**', 'dist/**', 'node_modules/**', 'coverage/**']
  }
];
