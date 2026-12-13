/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Keyapprove1Inputs */

const en_review_keyapprove1 = /** @type {(inputs: Review_Keyapprove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`approve`)
};

const pt_review_keyapprove1 = /** @type {(inputs: Review_Keyapprove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`aprovar`)
};

/**
* | output |
* | --- |
* | "approve" |
*
* @param {Review_Keyapprove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_keyapprove1 = /** @type {((inputs?: Review_Keyapprove1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Keyapprove1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_keyapprove1(inputs)
	return en_review_keyapprove1(inputs)
});
export { review_keyapprove1 as "review.keyApprove" }