/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Queuelabel1Inputs */

const en_review_queuelabel1 = /** @type {(inputs: Review_Queuelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries to review`)
};

const pt_review_queuelabel1 = /** @type {(inputs: Review_Queuelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos por rever`)
};

/**
* | output |
* | --- |
* | "Entries to review" |
*
* @param {Review_Queuelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_queuelabel1 = /** @type {((inputs?: Review_Queuelabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Queuelabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_queuelabel1(inputs)
	return en_review_queuelabel1(inputs)
});
export { review_queuelabel1 as "review.queueLabel" }