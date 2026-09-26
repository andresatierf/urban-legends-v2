/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_Reviewentries1Inputs */

const en_section_reviewentries1 = /** @type {(inputs: Section_Reviewentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries`)
};

const pt_section_reviewentries1 = /** @type {(inputs: Section_Reviewentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos`)
};

/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Section_Reviewentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_reviewentries1 = /** @type {((inputs?: Section_Reviewentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_Reviewentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_reviewentries1(inputs)
	return en_section_reviewentries1(inputs)
});
export { section_reviewentries1 as "section.reviewEntries" }