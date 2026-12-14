/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Undoreason1Inputs */

const en_review_undoreason1 = /** @type {(inputs: Review_Undoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Approval undone by the reviewer.`)
};

const pt_review_undoreason1 = /** @type {(inputs: Review_Undoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aprovação desfeita pelo Revisor.`)
};

/**
* | output |
* | --- |
* | "Approval undone by the reviewer." |
*
* @param {Review_Undoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_undoreason1 = /** @type {((inputs?: Review_Undoreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Undoreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_undoreason1(inputs)
	return en_review_undoreason1(inputs)
});
export { review_undoreason1 as "review.undoReason" }