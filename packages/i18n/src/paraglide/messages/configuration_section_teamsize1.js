/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_Teamsize1Inputs */

const en_configuration_section_teamsize1 = /** @type {(inputs: Configuration_Section_Teamsize1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team size`)
};

const pt_configuration_section_teamsize1 = /** @type {(inputs: Configuration_Section_Teamsize1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tamanho da equipa`)
};

/**
* | output |
* | --- |
* | "Team size" |
*
* @param {Configuration_Section_Teamsize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_teamsize1 = /** @type {((inputs?: Configuration_Section_Teamsize1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_Teamsize1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_teamsize1(inputs)
	return en_configuration_section_teamsize1(inputs)
});
export { configuration_section_teamsize1 as "configuration.section.teamSize" }