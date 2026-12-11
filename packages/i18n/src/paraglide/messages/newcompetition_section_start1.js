/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Section_Start1Inputs */

const en_newcompetition_section_start1 = /** @type {(inputs: Newcompetition_Section_Start1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Start`)
};

const pt_newcompetition_section_start1 = /** @type {(inputs: Newcompetition_Section_Start1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Início`)
};

/**
* | output |
* | --- |
* | "Start" |
*
* @param {Newcompetition_Section_Start1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_section_start1 = /** @type {((inputs?: Newcompetition_Section_Start1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Section_Start1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_section_start1(inputs)
	return en_newcompetition_section_start1(inputs)
});
export { newcompetition_section_start1 as "newCompetition.section.start" }