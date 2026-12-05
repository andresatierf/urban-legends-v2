/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Rejectapprovedbody2Inputs */

const en_review_rejectapprovedbody2 = /** @type {(inputs: Review_Rejectapprovedbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejecting reverses its points. The team sees your reason.`)
};

const pt_review_rejectapprovedbody2 = /** @type {(inputs: Review_Rejectapprovedbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitar reverte os seus pontos. A equipa vê o teu motivo.`)
};

/**
* | output |
* | --- |
* | "Rejecting reverses its points. The team sees your reason." |
*
* @param {Review_Rejectapprovedbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_rejectapprovedbody2 = /** @type {((inputs?: Review_Rejectapprovedbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Rejectapprovedbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_rejectapprovedbody2(inputs)
	return en_review_rejectapprovedbody2(inputs)
});
export { review_rejectapprovedbody2 as "review.rejectApprovedBody" }