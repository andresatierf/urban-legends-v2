/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Configurationconflict1Inputs */

const en_error_configurationconflict1 = /** @type {(inputs: Error_Configurationconflict1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Someone else changed the rules while you were editing. Reload and try again.`)
};

const pt_error_configurationconflict1 = /** @type {(inputs: Error_Configurationconflict1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Outra pessoa alterou as regras enquanto editavas. Recarrega e tenta novamente.`)
};

/**
* | output |
* | --- |
* | "Someone else changed the rules while you were editing. Reload and try again." |
*
* @param {Error_Configurationconflict1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_configurationconflict1 = /** @type {((inputs?: Error_Configurationconflict1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Configurationconflict1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_configurationconflict1(inputs)
	return en_error_configurationconflict1(inputs)
});
export { error_configurationconflict1 as "error.configurationConflict" }