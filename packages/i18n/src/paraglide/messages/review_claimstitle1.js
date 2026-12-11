/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Claimstitle1Inputs */

const en_review_claimstitle1 = /** @type {(inputs: Review_Claimstitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Review claims`)
};

const pt_review_claimstitle1 = /** @type {(inputs: Review_Claimstitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rever pedidos`)
};

/**
* | output |
* | --- |
* | "Review claims" |
*
* @param {Review_Claimstitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_claimstitle1 = /** @type {((inputs?: Review_Claimstitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Claimstitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_claimstitle1(inputs)
	return en_review_claimstitle1(inputs)
});
export { review_claimstitle1 as "review.claimsTitle" }