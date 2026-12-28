const js = require('@eslint/js');
const globals = require('globals');

const rules = {
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
  'no-empty': ['error', { allowEmptyCatch: true }],
};

module.exports = [
  { ignores: ['node_modules/', '**/*.min.js', '.wrangler/', '.claude/'] },
  js.configs.recommended,
  { files: ['src/worker.js'], languageOptions: { sourceType: 'module', globals: { ...globals.serviceworker } }, rules },
  // the generator's page script is sent to the browser
  { files: ['generator/worker.js'], languageOptions: { sourceType: 'module', globals: { ...globals.serviceworker, ...globals.browser } }, rules },
  {
    files: ['src/app.js'],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.browser,
        $: 'readonly', UI: 'readonly', player_config: 'readonly', bootstrap: 'readonly', marked: 'readonly', DOMPurify: 'readonly',
        pdfjsLib: 'readonly', videojs: 'readonly', Plyr: 'readonly', DPlayer: 'readonly', APlayer: 'readonly',
      },
    },
    rules,
  },
  { files: ['assets/i18n/*.js'], languageOptions: { sourceType: 'script', globals: { gdiWords: 'readonly' } } },
  { files: ['assets/motion.js', 'assets/i18n.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser } }, rules },
  { files: ['sw.js'], languageOptions: { sourceType: 'script', globals: { ...globals.serviceworker } }, rules },
  { files: ['scripts/*.js', 'eslint.config.js'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } }, rules },
];
