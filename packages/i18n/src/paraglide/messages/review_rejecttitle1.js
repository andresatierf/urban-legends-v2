/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Rejecttitle1Inputs */

const en_review_rejecttitle1 = /** @type {(inputs: Review_Rejecttitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reject this entry`)
};

const pt_review_rejecttitle1 = /** @type {(inputs: Review_Rejecttitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitar este registo`)
};

/**
* | output |
* | --- |
* | "Reject this entry" |
*
* @param {Review_Rejecttitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rejecttitle1 = /** @type {((inputs?: Review_Rejecttitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Rejecttitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rejecttitle1(inputs)
	return en_review_rejecttitle1(inputs)
});
export { review_rejecttitle1 as "review.rejectTitle" }