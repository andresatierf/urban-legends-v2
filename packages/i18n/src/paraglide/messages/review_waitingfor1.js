/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ duration: NonNullable<unknown> }} Review_Waitingfor1Inputs */

const en_review_waitingfor1 = /** @type {(inputs: Review_Waitingfor1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Waiting ${i?.duration}`)
};

const pt_review_waitingfor1 = /** @type {(inputs: Review_Waitingfor1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`À espera há ${i?.duration}`)
};

/**
* | output |
* | --- |
* | "Waiting {duration}" |
*
* @param {Review_Waitingfor1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_waitingfor1 = /** @type {((inputs: Review_Waitingfor1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Waitingfor1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_waitingfor1(inputs)
	return en_review_waitingfor1(inputs)
});
export { review_waitingfor1 as "review.waitingFor" }