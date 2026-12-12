/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competitiondetails_Section_Detailsreason2Inputs */

const en_competitiondetails_section_detailsreason2 = /** @type {(inputs: Competitiondetails_Section_Detailsreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What everyone sees on the Overview.`)
};

const pt_competitiondetails_section_detailsreason2 = /** @type {(inputs: Competitiondetails_Section_Detailsreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O que todos veem na Visão geral.`)
};

/**
* | output |
* | --- |
* | "What everyone sees on the Overview." |
*
* @param {Competitiondetails_Section_Detailsreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competitiondetails_section_detailsreason2 = /** @type {((inputs?: Competitiondetails_Section_Detailsreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competitiondetails_Section_Detailsreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competitiondetails_section_detailsreason2(inputs)
	return en_competitiondetails_section_detailsreason2(inputs)
});
export { competitiondetails_section_detailsreason2 as "competitionDetails.section.detailsReason" }