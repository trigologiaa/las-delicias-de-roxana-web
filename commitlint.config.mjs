const USER_STORY = /^us-\d{2,}$/u;
const PRINTABLE_ASCII = /^[ -~]*$/u;
const NOT_IMPERATIVE =
  /^(?:add|chang|configur|creat|delet|document|enforc|fix|implement|improv|introduc|mov|refactor|remov|renam|updat|us)(?:ed|ing|es)\b/iu;

const localRules = {
  rules: {
    "header-ascii": ({ header }) => [
      PRINTABLE_ASCII.test(String(header)),
      "header must be written in English using ASCII characters only",
    ],
    "scope-user-story": ({ scope }) => [
      !scope || USER_STORY.test(scope),
      "scope must be the user story, for example us-03",
    ],
    "subject-imperative": ({ subject }) => [
      !NOT_IMPERATIVE.test(String(subject)),
      'subject must use the imperative mood: "add", not "added" or "adding"',
    ],
  },
};

const config = {
  extends: ["@commitlint/config-conventional"],
  plugins: [localRules],
  rules: {
    "body-leading-blank": [2, "always"],
    "body-max-line-length": [2, "always", 100],
    "footer-leading-blank": [2, "always"],
    "footer-max-line-length": [2, "always", 100],
    "header-ascii": [2, "always"],
    "header-max-length": [2, "always", 72],
    "header-trim": [2, "always"],
    "scope-case": [2, "always", "lower-case"],
    "scope-empty": [2, "never"],
    "scope-user-story": [2, "always"],
    "subject-imperative": [2, "always"],
    "type-enum": [
      2,
      "always",
      [
        "build",
        "chore",
        "ci",
        "docs",
        "feat",
        "fix",
        "perf",
        "refactor",
        "test",
      ],
    ],
  },
};

export default config;
