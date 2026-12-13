/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ subject: NonNullable<unknown> }} Review_Approveditem1Inputs */

const en_review_approveditem1 = /** @type {(inputs: Review_Approveditem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Approved ${i?.subject}.`)
};

const pt_review_approveditem1 = /** @type {(inputs: Review_Approveditem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Aprovado: ${i?.subject}.`)
};

/**
* | output |
* | --- |
* | "Approved {subject}." |
*
* @param {Review_Approveditem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_approveditem1 = /** @type {((inputs: Review_Approveditem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Approveditem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_approveditem1(inputs)
	return en_review_approveditem1(inputs)
});
export { review_approveditem1 as "review.approvedItem" }