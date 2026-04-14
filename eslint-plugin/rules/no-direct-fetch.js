/**
 * ESLint правило: no-direct-fetch
 *
 * Запрещает использование нативного fetch API и требует использовать
 * fetchJSON или fetchResponse из @introductory-assignment/common
 *
 * @type {import('eslint').Rule.RuleModule}
 */

module.exports = {
    meta: {
        type: 'problem',
        docs: {
            description: 'Запрещает нативный fetch, требует fetchJSON из common (с исключением для обёрток)',
        },
        messages: {
            noDirectFetch: 'Использование нативного fetch запрещено. Используйте fetchJSON из @introductory-assignment/common',
            missingImport: 'Функция "{{name}}" используется, но не импортирована из @introductory-assignment/common',
        },
        fixable: 'code',
        schema: [],
    },

    create(context) {
        const ALLOWED_FUNCTIONS = new Set(['fetchJSON', 'fetchResponse']);
        const REQUIRED_SOURCE = '@introductory-assignment/common';

        const importedFromCommon = new Set();
        const locallyDefined = new Set();

        let existingCommonImportNode = null;
        let commonImportAdded = false;

        function isInsideAllowedFunction(node) {
            let current = node;
            while (current.parent) {
                const parent = current.parent;
                if (parent.type === 'FunctionDeclaration' && parent.id && ALLOWED_FUNCTIONS.has(parent.id.name)) {
                    return true;
                }
                if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier' && ALLOWED_FUNCTIONS.has(parent.id.name)) {
                    const init = parent.init;
                    if (init && (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression')) {
                        return true;
                    }
                }
                current = parent;
            }
            return false;
        }

        return {
            ImportDeclaration(node) {
                if (node.source.value === REQUIRED_SOURCE) {
                    existingCommonImportNode = node;
                    for (const specifier of node.specifiers) {
                        if (specifier.type === 'ImportSpecifier') {
                            importedFromCommon.add(specifier.local.name);
                        }
                    }
                }
            },

            FunctionDeclaration(node) {
                const fnName = node.id?.name;
                if (fnName && ALLOWED_FUNCTIONS.has(fnName)) {
                    locallyDefined.add(fnName);
                }
            },

            VariableDeclarator(node) {
                if (node.id.type !== 'Identifier') return;
                const varName = node.id.name;
                if (ALLOWED_FUNCTIONS.has(varName) && node.init && (node.init.type === 'ArrowFunctionExpression' || node.init.type === 'FunctionExpression')) {
                    locallyDefined.add(varName);
                }
            },

            CallExpression(node) {
                const { callee } = node;
                if (callee.type !== 'Identifier') return;

                if (callee.name === 'fetch') {
                    if (isInsideAllowedFunction(node)) {
                        return;
                    }

                    context.report({
                        node: callee,
                        messageId: 'noDirectFetch',
                        fix(fixer) {
                            if (locallyDefined.has('fetchJSON')) {
                                return null;
                            }

                            const fixes = [];
                            fixes.push(fixer.replaceText(callee, 'fetchJSON'));

                            if (!importedFromCommon.has('fetchJSON') && !commonImportAdded) {
                                if (existingCommonImportNode) {
                                    const lastSpecifier = existingCommonImportNode.specifiers[existingCommonImportNode.specifiers.length - 1];
                                    fixes.push(fixer.insertTextAfter(lastSpecifier, ', fetchJSON'));
                                    importedFromCommon.add('fetchJSON');
                                } else {
                                    const importText = "import { fetchJSON } from '@introductory-assignment/common';\n";
                                    const sourceCode = context.getSourceCode();
                                    const lastImport = sourceCode.ast.body.filter(stmt => stmt.type === 'ImportDeclaration').pop();
                                    if (lastImport) {
                                        fixes.push(fixer.insertTextAfter(lastImport, `\n${importText}`));
                                    } else {
                                        const firstToken = sourceCode.ast.body[0];
                                        fixes.push(fixer.insertTextBefore(firstToken, importText));
                                    }
                                    importedFromCommon.add('fetchJSON');
                                    commonImportAdded = true;
                                }
                            }
                            return fixes;
                        },
                    });
                    return;
                }

                if (ALLOWED_FUNCTIONS.has(callee.name)) {
                    const fnName = callee.name;
                    if (!locallyDefined.has(fnName) && !importedFromCommon.has(fnName)) {
                        context.report({
                            node: callee,
                            messageId: 'missingImport',
                            data: { name: fnName },
                        });
                    }
                }
            },
        };
    },
};