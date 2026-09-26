/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Notfoundtitle2Inputs */

const en_shell_notfoundtitle2 = /** @type {(inputs: Shell_Notfoundtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Page not found`)
};

const pt_shell_notfoundtitle2 = /** @type {(inputs: Shell_Notfoundtitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Página não encontrada`)
};

/**
* | output |
* | --- |
* | "Page not found" |
*
* @param {Shell_Notfoundtitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_notfoundtitle2 = /** @type {((inputs?: Shell_Notfoundtitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Notfoundtitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_notfoundtitle2(inputs)
	return en_shell_notfoundtitle2(inputs)
});
export { shell_notfoundtitle2 as "shell.notFoundTitle" }