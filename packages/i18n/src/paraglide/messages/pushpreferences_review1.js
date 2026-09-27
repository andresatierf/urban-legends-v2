/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Review1Inputs */

const en_pushpreferences_review1 = /** @type {(inputs: Pushpreferences_Review1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Review`)
};

const pt_pushpreferences_review1 = /** @type {(inputs: Pushpreferences_Review1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revisão`)
};

/**
* | output |
* | --- |
* | "Review" |
*
* @param {Pushpreferences_Review1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_review1 = /** @type {((inputs?: Pushpreferences_Review1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Review1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_review1(inputs)
	return en_pushpreferences_review1(inputs)
});
export { pushpreferences_review1 as "pushPreferences.review" }