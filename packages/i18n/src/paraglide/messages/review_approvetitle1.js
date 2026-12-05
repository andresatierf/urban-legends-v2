/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Approvetitle1Inputs */

const en_review_approvetitle1 = /** @type {(inputs: Review_Approvetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this entry?`)
};

const pt_review_approvetitle1 = /** @type {(inputs: Review_Approvetitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este registo?`)
};

/**
* | output |
* | --- |
* | "Approve this entry?" |
*
* @param {Review_Approvetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_approvetitle1 = /** @type {((inputs?: Review_Approvetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Approvetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_approvetitle1(inputs)
	return en_review_approvetitle1(inputs)
});
export { review_approvetitle1 as "review.approveTitle" }