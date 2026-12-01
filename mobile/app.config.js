// Extends app.json. When EXPO_BASE_URL is set (e.g. "/fifty-two-website" for GitHub Pages),
// the web export is built to live under that path. Local development is unaffected.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
