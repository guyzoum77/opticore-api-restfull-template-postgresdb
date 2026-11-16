const js = require("@eslint/js");
const globals = require("globals");
const tsPlugin = require("@typescript-eslint/eslint-plugin");
const tsParser = require("@typescript-eslint/parser");
// eslint-plugin-import-x: the ESLint 10 compatible fork, registered under the "import" name so the rules keep their "import/" prefix.
const importPlugin = require("eslint-plugin-import-x");


module.exports = [
    { ignores: ["dist/**", "logs/**", "coverage/**", ".claude/**", "node_modules/**"] },
    js.configs.recommended,
    {
        files: ["**/*.ts", "**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            parser: tsParser,
            parserOptions: {
                sourceType: "module",
                ecmaVersion: "latest",
            },
            globals: globals.node,
        },
        plugins: {
            "@typescript-eslint": tsPlugin,
            import: importPlugin
        },
        rules: {
            "import/no-restricted-paths": [
                "error",
                {
                    zones: [
                        {
                            target: "./src/domain",
                            from: "./src/infrastructure",
                            message: "Domain layer must not depend on Infrastructure. Use interfaces from Core instead.",
                        },
                        {
                            target: "./src/core",
                            from: "./src/presentation",
                            message: "Core layer must not depend on Presentation. Core should remain framework-agnostic.",
                        },
                        {
                            target: "./src/application",
                            from: "./src/infrastructure",
                            message: "Application layer must depend on abstractions (Core), not implementations (Infrastructure).",
                        },
                        {
                            target: "./src/domain",
                            from: "./src/presentation",
                            message: "Domain must remain pure business logic. Presentation should call Application, not Domain directly.",
                        },
                    ],
                },
            ],
            "@typescript-eslint/no-unused-vars": ["warn"],
            "@typescript-eslint/explicit-function-return-type": "off",
        },
    },
    {
        // TypeScript checks undefined names and redeclarations itself (overloads, NodeJS types…); the core rules
        // only report false positives there, as typescript-eslint documents. Unused variables: its own rule.
        files: ["**/*.ts"],
        rules: {
            "no-undef": "off",
            "no-redeclare": "off",
            "no-unused-vars": "off",
        },
    },
];