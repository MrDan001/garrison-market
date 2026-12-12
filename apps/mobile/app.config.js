const baseConfig = require("./app.json");

module.exports = ({ config }) => {
  const expoConfig = config || baseConfig.expo;
  const compactBuild = process.env.GARRISON_ANDROID_COMPACT_BUILD === "1";

  if (!compactBuild) return expoConfig;

  const plugins = [...(expoConfig.plugins || [])];
  const buildPropertiesIndex = plugins.findIndex(
    (plugin) => Array.isArray(plugin) && plugin[0] === "expo-build-properties"
  );

  if (buildPropertiesIndex !== -1) {
    const [pluginName, options] = plugins[buildPropertiesIndex];
    plugins[buildPropertiesIndex] = [
      pluginName,
      {
        ...options,
        android: {
          ...options.android,
          buildArchs: ["arm64-v8a"],
          enableBundleCompression: true
        }
      }
    ];
  }

  return { ...expoConfig, plugins };
};
