/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Factaward1Inputs */

const en_review_factaward1 = /** @type {(inputs: Review_Factaward1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Would award`)
};

const pt_review_factaward1 = /** @type {(inputs: Review_Factaward1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Atribuiria`)
};

/**
* | output |
* | --- |
* | "Would award" |
*
* @param {Review_Factaward1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_factaward1 = /** @type {((inputs?: Review_Factaward1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Factaward1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_factaward1(inputs)
	return en_review_factaward1(inputs)
});
export { review_factaward1 as "review.factAward" }