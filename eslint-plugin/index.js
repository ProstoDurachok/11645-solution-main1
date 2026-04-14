/**
 * Кастомный ESLint плагин для проверки типов API
 */

const requireExportedApiConstructor = require('./rules/require-exported-api-constructor');
const requireTypedExpressHandlers = require('./rules/require-typed-express-handlers');
const noDirectFetch = require('./rules/no-direct-fetch');

module.exports.common = {
    rules: {
        'require-exported-api-constructor': requireExportedApiConstructor,
    },
};

module.exports.frontend = {
    rules: {
        'no-direct-fetch': noDirectFetch,
    },
};

module.exports.backend = {
    rules: {
        'require-typed-express-handlers': requireTypedExpressHandlers,
    },
};