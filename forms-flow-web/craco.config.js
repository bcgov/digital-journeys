module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        buffer: require.resolve("buffer/"),
        stream: require.resolve("stream-browserify"),
      };
      if (process.env.DEBUG_BUILD === "true") {
        webpackConfig.optimization.minimize = false;
      }
      return webpackConfig;
    },
  },
};
