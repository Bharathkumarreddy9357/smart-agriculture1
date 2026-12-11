const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Fix react-native/asset-registry resolution
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  'react-native/asset-registry': path.resolve(
    __dirname,
    'node_modules/@react-native/assets-registry/registry.js'
  ),
};

module.exports = config;
