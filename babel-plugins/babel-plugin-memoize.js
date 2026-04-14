module.exports = function (babel) {
  const { types: t } = babel;

  return {
    name: 'memoize-plugin',
    visitor: {
      "FunctionDeclaration|VariableDeclaration"(path) {
        const node = path.node;
        const comments = node.leadingComments;

        if (!comments || !comments.some(c => c.value.trim() === '@memoized')) return;

        let functionPath;
        let name;

        if (path.isFunctionDeclaration()) {
          functionPath = path;
          name = node.id.name;
        } else if (path.isVariableDeclaration()) {
          const declarator = node.declarations[0];
          if (t.isFunction(declarator.init)) {
            functionPath = path.get('declarations.0.init');
            name = declarator.id.name;
          }
        }

        if (!name || !functionPath) return;

        const cacheId = path.scope.generateUidIdentifier(`_cache_${name}`);
        const originalId = path.scope.generateUidIdentifier(`_original_${name}`);
        
        // Создаем Map для кэша
        const cacheDeclaration = t.variableDeclaration('const', [
          t.variableDeclarator(cacheId, t.newExpression(t.identifier('Map'), []))
        ]);

        // Извлекаем саму функцию
        const originalFunction = t.isFunctionDeclaration(functionPath.node) 
          ? t.functionExpression(null, functionPath.node.params, functionPath.node.body)
          : functionPath.node;

        const originalDeclaration = t.variableDeclaration('const', [
          t.variableDeclarator(originalId, originalFunction)
        ]);

        // Новая логика функции
        const argsId = t.identifier('args');
        const keyId = t.identifier('key');
        
        const wrapperFunction = t.functionExpression(
          t.isFunctionDeclaration(path.node) ? t.identifier(name) : null,
          originalFunction.params,
          t.blockStatement([
            // Формируем ключ (JSON.stringify для поддержки нескольких аргументов)
            t.variableDeclaration('const', [
              t.variableDeclarator(keyId, t.callExpression(
                t.memberExpression(t.identifier('JSON'), t.identifier('stringify')),
                [t.arrayExpression(originalFunction.params.map(p => t.identifier(p.name)))]
              ))
            ]),
            // Проверка кэша
            t.ifStatement(
              t.callExpression(t.memberExpression(cacheId, t.identifier('has')), [keyId]),
              t.returnStatement(t.callExpression(t.memberExpression(cacheId, t.identifier('get')), [keyId]))
            ),
            // Вызов оригинала и сохранение
            t.variableDeclaration('const', [
              t.variableDeclarator(t.identifier('result'), t.callExpression(
                t.memberExpression(originalId, t.identifier('apply')),
                [t.thisExpression(), t.arrayExpression(originalFunction.params.map(p => t.identifier(p.name)))]
              ))
            ]),
            t.expressionStatement(t.callExpression(t.memberExpression(cacheId, t.identifier('set')), [
              keyId, t.identifier('result')
            ])),
            t.returnStatement(t.identifier('result'))
          ])
        );

        if (path.isFunctionDeclaration()) {
          path.replaceWithMultiple([
            cacheDeclaration,
            originalDeclaration,
            t.functionDeclaration(t.identifier(name), wrapperFunction.params, wrapperFunction.body)
          ]);
        } else {
          path.insertBefore(cacheDeclaration);
          path.insertBefore(originalDeclaration);
          path.get('declarations.0.init').replaceWith(wrapperFunction);
        }
        
        path.skip();
      }
    }
  };
};