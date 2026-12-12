/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Entriestitle1Inputs */

const en_review_entriestitle1 = /** @type {(inputs: Review_Entriestitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Review entries`)
};

const pt_review_entriestitle1 = /** @type {(inputs: Review_Entriestitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rever registos`)
};

/**
* | output |
* | --- |
* | "Review entries" |
*
* @param {Review_Entriestitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_entriestitle1 = /** @type {((inputs?: Review_Entriestitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Entriestitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_entriestitle1(inputs)
	return en_review_entriestitle1(inputs)
});
export { review_entriestitle1 as "review.entriesTitle" }