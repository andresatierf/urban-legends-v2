/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capcounts_Group1Inputs */

const en_configuration_capcounts_group1 = /** @type {(inputs: Configuration_Capcounts_Group1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Group entries only`)
};

const pt_configuration_capcounts_group1 = /** @type {(inputs: Configuration_Capcounts_Group1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só registos de grupo`)
};

/**
* | output |
* | --- |
* | "Group entries only" |
*
* @param {Configuration_Capcounts_Group1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capcounts_group1 = /** @type {((inputs?: Configuration_Capcounts_Group1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capcounts_Group1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capcounts_group1(inputs)
	return en_configuration_capcounts_group1(inputs)
});
export { configuration_capcounts_group1 as "configuration.capCounts.group" }