/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Rejectbody1Inputs */

const en_review_rejectbody1 = /** @type {(inputs: Review_Rejectbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The team sees your reason.`)
};

const pt_review_rejectbody1 = /** @type {(inputs: Review_Rejectbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A equipa vê o teu motivo.`)
};

/**
* | output |
* | --- |
* | "The team sees your reason." |
*
* @param {Review_Rejectbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rejectbody1 = /** @type {((inputs?: Review_Rejectbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Rejectbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rejectbody1(inputs)
	return en_review_rejectbody1(inputs)
});
export { review_rejectbody1 as "review.rejectBody" }