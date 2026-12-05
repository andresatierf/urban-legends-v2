/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_ApprovedInputs */

const en_review_approved = /** @type {(inputs: Review_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry approved.`)
};

const pt_review_approved = /** @type {(inputs: Review_ApprovedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo aprovado.`)
};

/**
* | output |
* | --- |
* | "Entry approved." |
*
* @param {Review_ApprovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_approved = /** @type {((inputs?: Review_ApprovedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_ApprovedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_approved(inputs)
	return en_review_approved(inputs)
});
export { review_approved as "review.approved" }