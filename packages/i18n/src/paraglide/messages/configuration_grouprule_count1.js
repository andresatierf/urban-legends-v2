/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Grouprule_Count1Inputs */

const en_configuration_grouprule_count1 = /** @type {(inputs: Configuration_Grouprule_Count1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Number of people`)
};

const pt_configuration_grouprule_count1 = /** @type {(inputs: Configuration_Grouprule_Count1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Número de pessoas`)
};

/**
* | output |
* | --- |
* | "Number of people" |
*
* @param {Configuration_Grouprule_Count1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_grouprule_count1 = /** @type {((inputs?: Configuration_Grouprule_Count1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Grouprule_Count1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_grouprule_count1(inputs)
	return en_configuration_grouprule_count1(inputs)
});
export { configuration_grouprule_count1 as "configuration.groupRule.count" }