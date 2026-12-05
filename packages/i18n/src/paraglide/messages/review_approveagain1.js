/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Approveagain1Inputs */

const en_review_approveagain1 = /** @type {(inputs: Review_Approveagain1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approve again`)
};

const pt_review_approveagain1 = /** @type {(inputs: Review_Approveagain1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovar novamente`)
};

/**
* | output |
* | --- |
* | "Approve again" |
*
* @param {Review_Approveagain1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_approveagain1 = /** @type {((inputs?: Review_Approveagain1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Approveagain1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_approveagain1(inputs)
	return en_review_approveagain1(inputs)
});
export { review_approveagain1 as "review.approveAgain" }