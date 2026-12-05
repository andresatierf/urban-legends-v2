/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_RejectedInputs */

const en_review_rejected = /** @type {(inputs: Review_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry rejected.`)
};

const pt_review_rejected = /** @type {(inputs: Review_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo rejeitado.`)
};

/**
* | output |
* | --- |
* | "Entry rejected." |
*
* @param {Review_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rejected = /** @type {((inputs?: Review_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rejected(inputs)
	return en_review_rejected(inputs)
});
export { review_rejected as "review.rejected" }