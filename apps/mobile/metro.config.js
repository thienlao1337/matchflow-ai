const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

// Expo's Metro config detects the pnpm workspace on its own (SDK 52+).
module.exports = withNativewind(getDefaultConfig(__dirname, { isCSSEnabled: true }));
