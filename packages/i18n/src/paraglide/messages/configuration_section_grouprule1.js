/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_Grouprule1Inputs */

const en_configuration_section_grouprule1 = /** @type {(inputs: Configuration_Section_Grouprule1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Group rule`)
};

const pt_configuration_section_grouprule1 = /** @type {(inputs: Configuration_Section_Grouprule1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Regra de grupo`)
};

/**
* | output |
* | --- |
* | "Group rule" |
*
* @param {Configuration_Section_Grouprule1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_grouprule1 = /** @type {((inputs?: Configuration_Section_Grouprule1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_Grouprule1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_grouprule1(inputs)
	return en_configuration_section_grouprule1(inputs)
});
export { configuration_section_grouprule1 as "configuration.section.groupRule" }