/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Factlinked1Inputs */

const en_review_factlinked1 = /** @type {(inputs: Review_Factlinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Linked entries`)
};

const pt_review_factlinked1 = /** @type {(inputs: Review_Factlinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos ligados`)
};

/**
* | output |
* | --- |
* | "Linked entries" |
*
* @param {Review_Factlinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_factlinked1 = /** @type {((inputs?: Review_Factlinked1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Factlinked1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_factlinked1(inputs)
	return en_review_factlinked1(inputs)
});
export { review_factlinked1 as "review.factLinked" }