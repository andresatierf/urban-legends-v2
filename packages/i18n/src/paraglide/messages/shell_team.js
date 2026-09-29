/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_TeamInputs */

const en_shell_team = /** @type {(inputs: Shell_TeamInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team`)
};

const pt_shell_team = /** @type {(inputs: Shell_TeamInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa`)
};

/**
* | output |
* | --- |
* | "Team" |
*
* @param {Shell_TeamInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_team = /** @type {((inputs?: Shell_TeamInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_TeamInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_team(inputs)
	return en_shell_team(inputs)
});
export { shell_team as "shell.team" }