/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Backtoqueue2Inputs */

const en_review_backtoqueue2 = /** @type {(inputs: Review_Backtoqueue2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Back to the queue`)
};

const pt_review_backtoqueue2 = /** @type {(inputs: Review_Backtoqueue2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Voltar à fila`)
};

/**
* | output |
* | --- |
* | "Back to the queue" |
*
* @param {Review_Backtoqueue2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_backtoqueue2 = /** @type {((inputs?: Review_Backtoqueue2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Backtoqueue2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_backtoqueue2(inputs)
	return en_review_backtoqueue2(inputs)
});
export { review_backtoqueue2 as "review.backToQueue" }