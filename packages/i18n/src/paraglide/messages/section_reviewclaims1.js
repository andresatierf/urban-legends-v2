/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_Reviewclaims1Inputs */

const en_section_reviewclaims1 = /** @type {(inputs: Section_Reviewclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Claims`)
};

const pt_section_reviewclaims1 = /** @type {(inputs: Section_Reviewclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reivindicações`)
};

/**
* | output |
* | --- |
* | "Claims" |
*
* @param {Section_Reviewclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_reviewclaims1 = /** @type {((inputs?: Section_Reviewclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_Reviewclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_reviewclaims1(inputs)
	return en_section_reviewclaims1(inputs)
});
export { section_reviewclaims1 as "section.reviewClaims" }