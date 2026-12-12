/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ message: NonNullable<unknown> }} Review_Noneleft1Inputs */

const en_review_noneleft1 = /** @type {(inputs: Review_Noneleft1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.message} Nothing left to review.`)
};

const pt_review_noneleft1 = /** @type {(inputs: Review_Noneleft1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.message} Não falta nada por rever.`)
};

/**
* | output |
* | --- |
* | "{message} Nothing left to review." |
*
* @param {Review_Noneleft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_noneleft1 = /** @type {((inputs: Review_Noneleft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Noneleft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_noneleft1(inputs)
	return en_review_noneleft1(inputs)
});
export { review_noneleft1 as "review.noneLeft" }