/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Nolinked1Inputs */

const en_review_nolinked1 = /** @type {(inputs: Review_Nolinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`None`)
};

const pt_review_nolinked1 = /** @type {(inputs: Review_Nolinked1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhum`)
};

/**
* | output |
* | --- |
* | "None" |
*
* @param {Review_Nolinked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_nolinked1 = /** @type {((inputs?: Review_Nolinked1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Nolinked1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_nolinked1(inputs)
	return en_review_nolinked1(inputs)
});
export { review_nolinked1 as "review.noLinked" }