/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidtransition1Inputs */

const en_error_invalidtransition1 = /** @type {(inputs: Error_Invalidtransition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The competition can't move to that phase from where it is.`)
};

const pt_error_invalidtransition1 = /** @type {(inputs: Error_Invalidtransition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A competição não pode passar para essa fase a partir da atual.`)
};

/**
* | output |
* | --- |
* | "The competition can't move to that phase from where it is." |
*
* @param {Error_Invalidtransition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidtransition1 = /** @type {((inputs?: Error_Invalidtransition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidtransition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidtransition1(inputs)
	return en_error_invalidtransition1(inputs)
});
export { error_invalidtransition1 as "error.invalidTransition" }