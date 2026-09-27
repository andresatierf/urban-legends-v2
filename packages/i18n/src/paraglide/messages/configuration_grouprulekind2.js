/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Grouprulekind2Inputs */

const en_configuration_grouprulekind2 = /** @type {(inputs: Configuration_Grouprulekind2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Counted as`)
};

const pt_configuration_grouprulekind2 = /** @type {(inputs: Configuration_Grouprulekind2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Contada como`)
};

/**
* | output |
* | --- |
* | "Counted as" |
*
* @param {Configuration_Grouprulekind2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_grouprulekind2 = /** @type {((inputs?: Configuration_Grouprulekind2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Grouprulekind2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_grouprulekind2(inputs)
	return en_configuration_grouprulekind2(inputs)
});
export { configuration_grouprulekind2 as "configuration.groupRuleKind" }