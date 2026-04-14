module.exports = {
  extends: ['@commitlint/config-conventional'],

  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert'
      ]
    ],

    'scope-case': [2, 'always', 'lower-case'],

    'subject-case': [2, 'always', 'sentence-case'],

    'subject-empty': [2, 'never'],

    'subject-full-stop': [2, 'never', '.'],

    'header-max-length': [2, 'always', 100],

    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never'],
    'body-leading-blank': [2, 'always'],
    'footer-leading-blank': [2, 'always'],
  },

  parserPreset: {
    parserOpts: {
      headerPattern: /^(\w+)(?:\(([\w-]+)\))?!?: (.+)$/,
      headerCorrespondence: ['type', 'scope', 'subject'],
    },
  },
};