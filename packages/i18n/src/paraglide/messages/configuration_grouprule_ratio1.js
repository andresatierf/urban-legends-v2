/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Grouprule_Ratio1Inputs */

const en_configuration_grouprule_ratio1 = /** @type {(inputs: Configuration_Grouprule_Ratio1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Share of the team`)
};

const pt_configuration_grouprule_ratio1 = /** @type {(inputs: Configuration_Grouprule_Ratio1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Parte da equipa`)
};

/**
* | output |
* | --- |
* | "Share of the team" |
*
* @param {Configuration_Grouprule_Ratio1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_grouprule_ratio1 = /** @type {((inputs?: Configuration_Grouprule_Ratio1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Grouprule_Ratio1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_grouprule_ratio1(inputs)
	return en_configuration_grouprule_ratio1(inputs)
});
export { configuration_grouprule_ratio1 as "configuration.groupRule.ratio" }