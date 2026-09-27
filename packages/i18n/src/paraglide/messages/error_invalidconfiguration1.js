/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidconfiguration1Inputs */

const en_error_invalidconfiguration1 = /** @type {(inputs: Error_Invalidconfiguration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Some of the rules aren't valid. Check the highlighted fields.`)
};

const pt_error_invalidconfiguration1 = /** @type {(inputs: Error_Invalidconfiguration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Algumas das regras não são válidas. Verifica os campos assinalados.`)
};

/**
* | output |
* | --- |
* | "Some of the rules aren't valid. Check the highlighted fields." |
*
* @param {Error_Invalidconfiguration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidconfiguration1 = /** @type {((inputs?: Error_Invalidconfiguration1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidconfiguration1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidconfiguration1(inputs)
	return en_error_invalidconfiguration1(inputs)
});
export { error_invalidconfiguration1 as "error.invalidConfiguration" }