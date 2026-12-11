/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Facthappened1Inputs */

const en_review_facthappened1 = /** @type {(inputs: Review_Facthappened1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Happened`)
};

const pt_review_facthappened1 = /** @type {(inputs: Review_Facthappened1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aconteceu`)
};

/**
* | output |
* | --- |
* | "Happened" |
*
* @param {Review_Facthappened1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_facthappened1 = /** @type {((inputs?: Review_Facthappened1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Facthappened1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_facthappened1(inputs)
	return en_review_facthappened1(inputs)
});
export { review_facthappened1 as "review.factHappened" }