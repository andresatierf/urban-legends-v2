/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Requestrejected1Inputs */

const en_error_requestrejected1 = /** @type {(inputs: Error_Requestrejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This team has already turned down your request.`)
};

const pt_error_requestrejected1 = /** @type {(inputs: Error_Requestrejected1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta equipa já recusou o teu pedido.`)
};

/**
* | output |
* | --- |
* | "This team has already turned down your request." |
*
* @param {Error_Requestrejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_requestrejected1 = /** @type {((inputs?: Error_Requestrejected1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Requestrejected1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_requestrejected1(inputs)
	return en_error_requestrejected1(inputs)
});
export { error_requestrejected1 as "error.requestRejected" }