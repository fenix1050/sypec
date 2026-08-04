/** @type {import("lint-staged").Config} */
const config = {
  '*.{js,ts,tsx,json,md,yml,yaml}': ['prettier --write'],
  '*.{js,ts,tsx}': ['eslint --fix'],
}

export default config
