module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Handle Flow types in React Native polyfills
      '@babel/plugin-transform-flow-strip-types',
      // Other plugins as needed
    ],
  };
};