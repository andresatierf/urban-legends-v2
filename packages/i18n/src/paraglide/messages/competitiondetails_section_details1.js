/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competitiondetails_Section_Details1Inputs */

const en_competitiondetails_section_details1 = /** @type {(inputs: Competitiondetails_Section_Details1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Details`)
};

const pt_competitiondetails_section_details1 = /** @type {(inputs: Competitiondetails_Section_Details1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Detalhes`)
};

/**
* | output |
* | --- |
* | "Details" |
*
* @param {Competitiondetails_Section_Details1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competitiondetails_section_details1 = /** @type {((inputs?: Competitiondetails_Section_Details1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competitiondetails_Section_Details1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competitiondetails_section_details1(inputs)
	return en_competitiondetails_section_details1(inputs)
});
export { competitiondetails_section_details1 as "competitionDetails.section.details" }