/**
 * ESLint правило: require-exported-api-constructor
 *
 * Проверяет, что все типы, использующие ApiConstructor, экспортируются.
 *
 * @type {import('eslint').Rule.RuleModule}
 */

module.exports = {
    meta: {
        type: 'problem',
        docs: {
            description: 'Требует экспорта всех типов, использующих ApiConstructor',
            category: 'Best Practices',
            recommended: true,
        },
        messages: {
            missingExport:
                'Тип "{{typeName}}", использующий ApiConstructor, должен быть экспортирован',
        },
        schema: [],
    },

    create(context) {
        return {
            TSTypeAliasDeclaration(node) {
                if (!containsApiConstructor(node.typeAnnotation)) {
                    return;
                }
                if (!isExported(node)) {
                    context.report({
                        node: node.id,
                        messageId: 'missingExport',
                        data: { typeName: node.id.name },
                    });
                }
            },

            TSInterfaceDeclaration(node) {
                const hasApiInExtends = node.extends?.some(ext => containsApiConstructor(ext)) ?? false;
                const hasApiInBody = containsApiConstructor(node.body);

                if (!hasApiInExtends && !hasApiInBody) {
                    return;
                }
                if (!isExported(node)) {
                    context.report({
                        node: node.id,
                        messageId: 'missingExport',
                        data: { typeName: node.id.name },
                    });
                }
            },
        };
    },
};

function isExported(node) {
    const parent = node.parent;
    return parent && (parent.type === 'ExportNamedDeclaration' || parent.type === 'ExportDefaultDeclaration');
}

function containsApiConstructor(node) {
    if (!node || typeof node !== 'object') return false;

    if (node.type === 'Identifier' && node.name === 'ApiConstructor') {
        return true;
    }

    for (const key of Object.keys(node)) {
        if (key === 'parent' || key === 'range' || key === 'loc' || key === 'start' || key === 'end') {
            continue;
        }
        const child = node[key];
        if (Array.isArray(child)) {
            if (child.some(item => containsApiConstructor(item))) {
                return true;
            }
        } else if (child && typeof child === 'object') {
            if (containsApiConstructor(child)) {
                return true;
            }
        }
    }
    return false;
}