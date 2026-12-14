/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Keymove1Inputs */

const en_review_keymove1 = /** @type {(inputs: Review_Keymove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`next, previous`)
};

const pt_review_keymove1 = /** @type {(inputs: Review_Keymove1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`seguinte, anterior`)
};

/**
* | output |
* | --- |
* | "next, previous" |
*
* @param {Review_Keymove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_keymove1 = /** @type {((inputs?: Review_Keymove1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Keymove1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_keymove1(inputs)
	return en_review_keymove1(inputs)
});
export { review_keymove1 as "review.keyMove" }