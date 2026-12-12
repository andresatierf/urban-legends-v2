/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Noevidence1Inputs */

const en_review_noevidence1 = /** @type {(inputs: Review_Noevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No evidence.`)
};

const pt_review_noevidence1 = /** @type {(inputs: Review_Noevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sem provas.`)
};

/**
* | output |
* | --- |
* | "No evidence." |
*
* @param {Review_Noevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_noevidence1 = /** @type {((inputs?: Review_Noevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Noevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_noevidence1(inputs)
	return en_review_noevidence1(inputs)
});
export { review_noevidence1 as "review.noEvidence" }