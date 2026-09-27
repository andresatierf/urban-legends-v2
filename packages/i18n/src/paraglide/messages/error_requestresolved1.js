/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Requestresolved1Inputs */

const en_error_requestresolved1 = /** @type {(inputs: Error_Requestresolved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That request has already been answered.`)
};

const pt_error_requestresolved1 = /** @type {(inputs: Error_Requestresolved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse pedido já foi respondido.`)
};

/**
* | output |
* | --- |
* | "That request has already been answered." |
*
* @param {Error_Requestresolved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_requestresolved1 = /** @type {((inputs?: Error_Requestresolved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Requestresolved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_requestresolved1(inputs)
	return en_error_requestresolved1(inputs)
});
export { error_requestresolved1 as "error.requestResolved" }