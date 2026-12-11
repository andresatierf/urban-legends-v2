/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Factmission1Inputs */

const en_review_factmission1 = /** @type {(inputs: Review_Factmission1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission`)
};

const pt_review_factmission1 = /** @type {(inputs: Review_Factmission1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão`)
};

/**
* | output |
* | --- |
* | "Mission" |
*
* @param {Review_Factmission1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_factmission1 = /** @type {((inputs?: Review_Factmission1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Factmission1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_factmission1(inputs)
	return en_review_factmission1(inputs)
});
export { review_factmission1 as "review.factMission" }