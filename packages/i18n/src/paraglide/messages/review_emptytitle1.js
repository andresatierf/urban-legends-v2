/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Emptytitle1Inputs */

const en_review_emptytitle1 = /** @type {(inputs: Review_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing to review`)
};

const pt_review_emptytitle1 = /** @type {(inputs: Review_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada para rever`)
};

/**
* | output |
* | --- |
* | "Nothing to review" |
*
* @param {Review_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_emptytitle1 = /** @type {((inputs?: Review_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_emptytitle1(inputs)
	return en_review_emptytitle1(inputs)
});
export { review_emptytitle1 as "review.emptyTitle" }