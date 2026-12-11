/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Skiptocontent2Inputs */

const en_shell_skiptocontent2 = /** @type {(inputs: Shell_Skiptocontent2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skip to content`)
};

const pt_shell_skiptocontent2 = /** @type {(inputs: Shell_Skiptocontent2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Saltar para o conteúdo`)
};

/**
* | output |
* | --- |
* | "Skip to content" |
*
* @param {Shell_Skiptocontent2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_skiptocontent2 = /** @type {((inputs?: Shell_Skiptocontent2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Skiptocontent2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_skiptocontent2(inputs)
	return en_shell_skiptocontent2(inputs)
});
export { shell_skiptocontent2 as "shell.skipToContent" }