module.exports = function (babel) {
  const { types: t } = babel;

  const DEBUG_METHODS = ['log', 'debug', 'info', 'trace'];
  const DEBUG_VARS = ['isDebug', 'isDev', 'window.__DEBUG__'];

  const hasDebugComment = (node) => {
    return node.leadingComments && node.leadingComments.some(c => c.value.trim() === '@debug');
  };

  return {
    name: 'remove-debug-plugin',
    visitor: {
      DebuggerStatement(path) {
        if (!hasDebugComment(path.node)) {
          path.remove();
        }
      },
      CallExpression(path) {
        if (hasDebugComment(path.parentPath.node)) return;

        const callee = path.node.callee;
        if (
          t.isMemberExpression(callee) &&
          t.isIdentifier(callee.object, { name: 'console' }) &&
          DEBUG_METHODS.includes(callee.property.name)
        ) {
          path.remove();
        }
      },
      IfStatement(path) {
        if (hasDebugComment(path.node)) return;

        const testStr = path.get('test').toString();
        if (DEBUG_VARS.some(v => testStr.includes(v))) {
          path.remove();
        }
      }
    }
  };
};