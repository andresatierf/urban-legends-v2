/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_ActionsInputs */

const en_review_actions = /** @type {(inputs: Review_ActionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Review`)
};

const pt_review_actions = /** @type {(inputs: Review_ActionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revisão`)
};

/**
* | output |
* | --- |
* | "Review" |
*
* @param {Review_ActionsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_actions = /** @type {((inputs?: Review_ActionsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_ActionsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_actions(inputs)
	return en_review_actions(inputs)
});
export { review_actions as "review.actions" }