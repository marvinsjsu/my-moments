module.exports = {
  preset: "jest-expo",
  // Sibling worktrees live under .claude/worktrees; don't pick up their tests.
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/.claude/"],
  modulePathIgnorePatterns: ["<rootDir>/.claude/"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
};
