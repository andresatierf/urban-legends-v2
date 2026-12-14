/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ subject: NonNullable<unknown> }} Review_Rejecteditem1Inputs */

const en_review_rejecteditem1 = /** @type {(inputs: Review_Rejecteditem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejected ${i?.subject}.`)
};

const pt_review_rejecteditem1 = /** @type {(inputs: Review_Rejecteditem1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejeitado: ${i?.subject}.`)
};

/**
* | output |
* | --- |
* | "Rejected {subject}." |
*
* @param {Review_Rejecteditem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rejecteditem1 = /** @type {((inputs: Review_Rejecteditem1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Rejecteditem1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rejecteditem1(inputs)
	return en_review_rejecteditem1(inputs)
});
export { review_rejecteditem1 as "review.rejectedItem" }