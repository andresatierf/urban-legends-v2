/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competitiondetails_Section_Datesreason2Inputs */

const en_competitiondetails_section_datesreason2 = /** @type {(inputs: Competitiondetails_Section_Datesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`When registration runs and when the Competition is played.`)
};

const pt_competitiondetails_section_datesreason2 = /** @type {(inputs: Competitiondetails_Section_Datesreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quando decorrem as inscrições e quando se joga a Competição.`)
};

/**
* | output |
* | --- |
* | "When registration runs and when the Competition is played." |
*
* @param {Competitiondetails_Section_Datesreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competitiondetails_section_datesreason2 = /** @type {((inputs?: Competitiondetails_Section_Datesreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competitiondetails_Section_Datesreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competitiondetails_section_datesreason2(inputs)
	return en_competitiondetails_section_datesreason2(inputs)
});
export { competitiondetails_section_datesreason2 as "competitionDetails.section.datesReason" }