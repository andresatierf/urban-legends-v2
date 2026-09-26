/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabhome1Inputs */

const en_shell_tabhome1 = /** @type {(inputs: Shell_Tabhome1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Home`)
};

const pt_shell_tabhome1 = /** @type {(inputs: Shell_Tabhome1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Início`)
};

/**
* | output |
* | --- |
* | "Home" |
*
* @param {Shell_Tabhome1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabhome1 = /** @type {((inputs?: Shell_Tabhome1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabhome1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabhome1(inputs)
	return en_shell_tabhome1(inputs)
});
export { shell_tabhome1 as "shell.tabHome" }