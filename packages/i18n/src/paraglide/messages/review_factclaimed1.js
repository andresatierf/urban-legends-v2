/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Factclaimed1Inputs */

const en_review_factclaimed1 = /** @type {(inputs: Review_Factclaimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claimed`)
};

const pt_review_factclaimed1 = /** @type {(inputs: Review_Factclaimed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido`)
};

/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Review_Factclaimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_factclaimed1 = /** @type {((inputs?: Review_Factclaimed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Factclaimed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_factclaimed1(inputs)
	return en_review_factclaimed1(inputs)
});
export { review_factclaimed1 as "review.factClaimed" }