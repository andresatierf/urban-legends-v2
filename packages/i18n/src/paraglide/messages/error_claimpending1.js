/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Claimpending1Inputs */

const en_error_claimpending1 = /** @type {(inputs: Error_Claimpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This team already has a claim for this mission awaiting review.`)
};

const pt_error_claimpending1 = /** @type {(inputs: Error_Claimpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta equipa já tem um pedido desta missão à espera de revisão.`)
};

/**
* | output |
* | --- |
* | "This team already has a claim for this mission awaiting review." |
*
* @param {Error_Claimpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_claimpending1 = /** @type {((inputs?: Error_Claimpending1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Claimpending1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_claimpending1(inputs)
	return en_error_claimpending1(inputs)
});
export { error_claimpending1 as "error.claimPending" }