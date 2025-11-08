const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Optional: Ensure asset and source extensions include MapLibre requirements
config.resolver.assetExts.push('bin');
config.resolver.sourceExts.push('cjs');

// Make Metro listen on all network interfaces
config.server = {
  port: 8081,
};

module.exports = config;
