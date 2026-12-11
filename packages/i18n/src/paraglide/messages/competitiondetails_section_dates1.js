/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competitiondetails_Section_Dates1Inputs */

const en_competitiondetails_section_dates1 = /** @type {(inputs: Competitiondetails_Section_Dates1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dates`)
};

const pt_competitiondetails_section_dates1 = /** @type {(inputs: Competitiondetails_Section_Dates1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Datas`)
};

/**
* | output |
* | --- |
* | "Dates" |
*
* @param {Competitiondetails_Section_Dates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competitiondetails_section_dates1 = /** @type {((inputs?: Competitiondetails_Section_Dates1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competitiondetails_Section_Dates1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competitiondetails_section_dates1(inputs)
	return en_competitiondetails_section_dates1(inputs)
});
export { competitiondetails_section_dates1 as "competitionDetails.section.dates" }