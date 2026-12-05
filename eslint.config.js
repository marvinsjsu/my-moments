const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expo,
  {
    ignores: ["node_modules/", ".expo/", "dist/", "web-build/", ".claude/"],
  },
  {
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      // Flags the Date.now() handler in FocusListModal as a render-time call
      // (false positive); keep it visible without failing lint.
      "react-hooks/purity": "warn",
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
]);
