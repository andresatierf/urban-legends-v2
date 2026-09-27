/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Requestexpired1Inputs */

const en_error_requestexpired1 = /** @type {(inputs: Error_Requestexpired1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That request has expired.`)
};

const pt_error_requestexpired1 = /** @type {(inputs: Error_Requestexpired1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse pedido expirou.`)
};

/**
* | output |
* | --- |
* | "That request has expired." |
*
* @param {Error_Requestexpired1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_requestexpired1 = /** @type {((inputs?: Error_Requestexpired1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Requestexpired1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_requestexpired1(inputs)
	return en_error_requestexpired1(inputs)
});
export { error_requestexpired1 as "error.requestExpired" }