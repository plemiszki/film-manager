const globals = require("globals");
const react = require("eslint-plugin-react");
const eqeqeqFix = require("eslint-plugin-eqeqeq-fix");
const tsParser = require("@typescript-eslint/parser");

module.exports = [
	{
		files: ["**/*.{js,jsx,ts,tsx}"],
		...react.configs.flat.recommended, // works with JSX tags
		plugins: {
			react,
			"eqeqeq-fix": eqeqeqFix, // fix eqeqeq warning, which eslint does not do by default
		},
		languageOptions: {
			...react.configs.flat.recommended.languageOptions,
			ecmaVersion: "latest",
			sourceType: "module", // works with 'import'
			globals: {
				...globals.browser, // works with 'document'
				Images: "readonly", // image URLs, from Sprockets (app/assets/javascripts/me/images.js.erb)
			},
		},
		linterOptions: {
			reportUnusedDisableDirectives: "off", // ESLint 8 behaviour
		},
		settings: {
			react: {
				version: "detect", // silence warning
			},
		},
		rules: {
			...react.configs.flat.recommended.rules,
			...eqeqeqFix.configs.recommended.rules,
			semi: "warn",
			eqeqeq: "warn",
			"no-undef": "error",
			"react/prop-types": "off",
			"react/no-unknown-property": ["error", { ignore: ["jsx"] }],
		},
	},
	{
		files: ["**/*.{ts,tsx}"],
		languageOptions: {
			parser: tsParser, // parse TypeScript syntax (types, generics, etc.)
		},
	},
];
