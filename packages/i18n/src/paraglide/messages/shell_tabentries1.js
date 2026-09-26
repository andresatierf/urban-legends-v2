/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabentries1Inputs */

const en_shell_tabentries1 = /** @type {(inputs: Shell_Tabentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries`)
};

const pt_shell_tabentries1 = /** @type {(inputs: Shell_Tabentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos`)
};

/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Shell_Tabentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabentries1 = /** @type {((inputs?: Shell_Tabentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabentries1(inputs)
	return en_shell_tabentries1(inputs)
});
export { shell_tabentries1 as "shell.tabEntries" }