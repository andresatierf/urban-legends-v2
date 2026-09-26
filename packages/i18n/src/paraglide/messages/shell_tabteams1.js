/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabteams1Inputs */

const en_shell_tabteams1 = /** @type {(inputs: Shell_Tabteams1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams`)
};

const pt_shell_tabteams1 = /** @type {(inputs: Shell_Tabteams1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipas`)
};

/**
* | output |
* | --- |
* | "Teams" |
*
* @param {Shell_Tabteams1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabteams1 = /** @type {((inputs?: Shell_Tabteams1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabteams1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabteams1(inputs)
	return en_shell_tabteams1(inputs)
});
export { shell_tabteams1 as "shell.tabTeams" }