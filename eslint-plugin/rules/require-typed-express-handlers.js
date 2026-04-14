/**
 * ESLint правило: require-typed-express-handlers
 *
 * Требует типизацию параметров Request и Response в Express обработчиках
 * на основе типов из @introductory-assignment/common
 */

module.exports = {
    meta: {
        type: 'problem',
        docs: {
            description: 'Требует типизацию параметров Request и Response в Express обработчиках на основе типов из @introductory-assignment/common',
            category: 'Best Practices',
            recommended: true,
        },
        messages: {
            missingTypes: 'Параметры Request и Response должны быть типизированы на основе типов из @introductory-assignment/common',
            missingRequest: 'Параметр Request должен быть типизирован на основе типов из @introductory-assignment/common',
            missingResponse: 'Параметр Response должен быть типизирован на основе типов из @introductory-assignment/common',
            notFromCommon: 'Тип "{{ name }}" должен быть импортирован из @introductory-assignment/common',
        },
        schema: [],
    },

    create(context) {
        const expressMethods = new Set(['get', 'post', 'put', 'delete', 'patch', 'use', 'all']);
        const reqRegex = /^(req|request|_req|_request)$/i;
        const resRegex = /^(res|response|_res|_response)$/i;

        const commonImports = new Set();

        function isIndexedAccessFromCommon(node) {
            if (!node || node.type !== 'TSIndexedAccessType') return false;
            const objectType = node.objectType;
            if (objectType.type !== 'TSTypeReference') return false;
            const typeName = objectType.typeName;
            if (typeName.type !== 'Identifier') return false;
            return commonImports.has(typeName.name);
        }

        function containsValidIndexedAccess(node) {
            if (!node || typeof node !== 'object') return false;
            if (isIndexedAccessFromCommon(node)) return true;

            const skipKeys = new Set(['parent', 'range', 'loc', 'start', 'end']);
            for (const key of Object.keys(node)) {
                if (skipKeys.has(key)) continue;
                const child = node[key];
                if (Array.isArray(child)) {
                    if (child.some(c => containsValidIndexedAccess(c))) return true;
                } else if (child && typeof child === 'object') {
                    if (containsValidIndexedAccess(child)) return true;
                }
            }
            return false;
        }

        function isTypedFromCommon(typeNode) {
            if (!typeNode || typeNode.type !== 'TSTypeReference') return false;
            const name = typeNode.typeName?.name;
            if (name !== 'Request' && name !== 'Response') return false;
            const typeArg = typeNode.typeArguments?.params[0];
            if (!typeArg) return false;
            return containsValidIndexedAccess(typeArg);
        }

        return {
            ImportDeclaration(node) {
                if (node.source.value === '@introductory-assignment/common') {
                    for (const spec of node.specifiers) {
                        if (spec.type === 'ImportSpecifier' && spec.imported.type === 'Identifier') {
                            commonImports.add(spec.local.name);
                        } else if (spec.type === 'ImportDefaultSpecifier') {
                            commonImports.add(spec.local.name);
                        } else if (spec.type === 'ImportNamespaceSpecifier') {
                            commonImports.add(spec.local.name);
                        }
                    }
                }
            },

            CallExpression(node) {
                if (node.callee.type !== 'MemberExpression') return;
                const methodName = node.callee.property.name;
                if (!expressMethods.has(methodName)) return;
                if (node.callee.object.type !== 'Identifier') return;

                const handler = node.arguments.find(arg =>
                    arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression'
                );
                if (!handler || handler.params.length < 2) return;

                const [reqParam, resParam] = handler.params;
                if (reqParam.type !== 'Identifier' || resParam.type !== 'Identifier') return;

                if (!reqRegex.test(reqParam.name) || !resRegex.test(resParam.name)) return;

                const reqType = reqParam.typeAnnotation?.typeAnnotation;
                const resType = resParam.typeAnnotation?.typeAnnotation;

                const reqOk = reqType && isTypedFromCommon(reqType);
                const resOk = resType && isTypedFromCommon(resType);

                if (reqOk && resOk) return;

                if (!reqType && !resType) {
                    context.report({ node: handler, messageId: 'missingTypes' });
                } else {
                    if (!reqOk) context.report({ node: reqParam, messageId: 'missingRequest' });
                    if (!resOk) context.report({ node: resParam, messageId: 'missingResponse' });
                }
            }
        };
    }
};