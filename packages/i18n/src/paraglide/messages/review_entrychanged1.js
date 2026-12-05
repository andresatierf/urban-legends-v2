/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_Entrychanged1Inputs */

const en_review_entrychanged1 = /** @type {(inputs: Review_Entrychanged1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This entry changed since you opened it. Check it and try again.`)
};

const pt_review_entrychanged1 = /** @type {(inputs: Review_Entrychanged1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Este registo mudou desde que o abriste. Verifica-o e tenta novamente.`)
};

/**
* | output |
* | --- |
* | "This entry changed since you opened it. Check it and try again." |
*
* @param {Review_Entrychanged1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_entrychanged1 = /** @type {((inputs?: Review_Entrychanged1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Entrychanged1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_entrychanged1(inputs)
	return en_review_entrychanged1(inputs)
});
export { review_entrychanged1 as "review.entryChanged" }