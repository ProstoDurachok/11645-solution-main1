module.exports = (api) => {
  const isProd = api.env('production');

  const plugins = [];

  if (isProd) {
    plugins.push(
      './babel-plugins/babel-plugin-memoize.js',
      './babel-plugins/babel-plugin-remove-debug.js'
    );
  }

  return {
    presets: [
      '@babel/preset-env',
      '@babel/preset-react',
      '@babel/preset-typescript',
    ],
    plugins,
  };
};