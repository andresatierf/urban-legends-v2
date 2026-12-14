/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_NoneInputs */

const en_review_none = /** @type {(inputs: Review_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing to review. Pending entries from the teams you review show up here, oldest first.`)
};

const pt_review_none = /** @type {(inputs: Review_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada para rever. Os registos pendentes das equipas que revês aparecem aqui, os mais antigos primeiro.`)
};

/**
* | output |
* | --- |
* | "Nothing to review. Pending entries from the teams you review show up here, oldest first." |
*
* @param {Review_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_none = /** @type {((inputs?: Review_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_none(inputs)
	return en_review_none(inputs)
});
export { review_none as "review.none" }