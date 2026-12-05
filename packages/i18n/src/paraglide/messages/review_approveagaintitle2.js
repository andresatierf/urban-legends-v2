/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Approveagaintitle2Inputs */

const en_review_approveagaintitle2 = /** @type {(inputs: Review_Approveagaintitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve this entry again?`)
};

const pt_review_approveagaintitle2 = /** @type {(inputs: Review_Approveagaintitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar este registo novamente?`)
};

/**
* | output |
* | --- |
* | "Approve this entry again?" |
*
* @param {Review_Approveagaintitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_approveagaintitle2 = /** @type {((inputs?: Review_Approveagaintitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Approveagaintitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_approveagaintitle2(inputs)
	return en_review_approveagaintitle2(inputs)
});
export { review_approveagaintitle2 as "review.approveAgainTitle" }