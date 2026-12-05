/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Emptybody1Inputs */

const en_review_emptybody1 = /** @type {(inputs: Review_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pending entries from the teams you review show up here, oldest first.`)
};

const pt_review_emptybody1 = /** @type {(inputs: Review_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os registos pendentes das equipas que revês aparecem aqui, os mais antigos primeiro.`)
};

/**
* | output |
* | --- |
* | "Pending entries from the teams you review show up here, oldest first." |
*
* @param {Review_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_emptybody1 = /** @type {((inputs?: Review_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_emptybody1(inputs)
	return en_review_emptybody1(inputs)
});
export { review_emptybody1 as "review.emptyBody" }