/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Keyreject1Inputs */

const en_review_keyreject1 = /** @type {(inputs: Review_Keyreject1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`reject`)
};

const pt_review_keyreject1 = /** @type {(inputs: Review_Keyreject1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`rejeitar`)
};

/**
* | output |
* | --- |
* | "reject" |
*
* @param {Review_Keyreject1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_keyreject1 = /** @type {((inputs?: Review_Keyreject1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Keyreject1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_keyreject1(inputs)
	return en_review_keyreject1(inputs)
});
export { review_keyreject1 as "review.keyReject" }