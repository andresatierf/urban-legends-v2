/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capcounts1Inputs */

const en_configuration_capcounts1 = /** @type {(inputs: Configuration_Capcounts1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Counts`)
};

const pt_configuration_capcounts1 = /** @type {(inputs: Configuration_Capcounts1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conta`)
};

/**
* | output |
* | --- |
* | "Counts" |
*
* @param {Configuration_Capcounts1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capcounts1 = /** @type {((inputs?: Configuration_Capcounts1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capcounts1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capcounts1(inputs)
	return en_configuration_capcounts1(inputs)
});
export { configuration_capcounts1 as "configuration.capCounts" }