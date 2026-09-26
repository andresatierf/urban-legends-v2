/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabstandings1Inputs */

const en_shell_tabstandings1 = /** @type {(inputs: Shell_Tabstandings1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Standings`)
};

const pt_shell_tabstandings1 = /** @type {(inputs: Shell_Tabstandings1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Classificação`)
};

/**
* | output |
* | --- |
* | "Standings" |
*
* @param {Shell_Tabstandings1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabstandings1 = /** @type {((inputs?: Shell_Tabstandings1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabstandings1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabstandings1(inputs)
	return en_shell_tabstandings1(inputs)
});
export { shell_tabstandings1 as "shell.tabStandings" }