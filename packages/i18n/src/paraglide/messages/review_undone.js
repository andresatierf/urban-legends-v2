/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ subject: NonNullable<unknown> }} Review_UndoneInputs */

const en_review_undone = /** @type {(inputs: Review_UndoneInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Approval undone: ${i?.subject} is rejected and its points reversed.`)
};

const pt_review_undone = /** @type {(inputs: Review_UndoneInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Aprovação desfeita: ${i?.subject} fica rejeitado e os pontos são revertidos.`)
};

/**
* | output |
* | --- |
* | "Approval undone: {subject} is rejected and its points reversed." |
*
* @param {Review_UndoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_undone = /** @type {((inputs: Review_UndoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_UndoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_undone(inputs)
	return en_review_undone(inputs)
});
export { review_undone as "review.undone" }