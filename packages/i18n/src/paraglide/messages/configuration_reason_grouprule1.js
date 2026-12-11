/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_Grouprule1Inputs */

const en_configuration_reason_grouprule1 = /** @type {(inputs: Configuration_Reason_Grouprule1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`How much of the Team an Entry needs for group points.`)
};

const pt_configuration_reason_grouprule1 = /** @type {(inputs: Configuration_Reason_Grouprule1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Que parte da Equipa uma Entrada precisa para pontos de grupo.`)
};

/**
* | output |
* | --- |
* | "How much of the Team an Entry needs for group points." |
*
* @param {Configuration_Reason_Grouprule1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_grouprule1 = /** @type {((inputs?: Configuration_Reason_Grouprule1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_Grouprule1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_grouprule1(inputs)
	return en_configuration_reason_grouprule1(inputs)
});
export { configuration_reason_grouprule1 as "configuration.reason.groupRule" }