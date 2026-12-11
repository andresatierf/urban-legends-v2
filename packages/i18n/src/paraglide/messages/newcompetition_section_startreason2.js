/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Section_Startreason2Inputs */

const en_newcompetition_section_startreason2 = /** @type {(inputs: Newcompetition_Section_Startreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A Preset fills in the Configuration; Blank leaves it to you.`)
};

const pt_newcompetition_section_startreason2 = /** @type {(inputs: Newcompetition_Section_Startreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma predefinição preenche a Configuração; Em branco deixa-a contigo.`)
};

/**
* | output |
* | --- |
* | "A Preset fills in the Configuration; Blank leaves it to you." |
*
* @param {Newcompetition_Section_Startreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_section_startreason2 = /** @type {((inputs?: Newcompetition_Section_Startreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Section_Startreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_section_startreason2(inputs)
	return en_newcompetition_section_startreason2(inputs)
});
export { newcompetition_section_startreason2 as "newCompetition.section.startReason" }