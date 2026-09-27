/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Addtier1Inputs */

const en_configuration_addtier1 = /** @type {(inputs: Configuration_Addtier1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add tier`)
};

const pt_configuration_addtier1 = /** @type {(inputs: Configuration_Addtier1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar escalão`)
};

/**
* | output |
* | --- |
* | "Add tier" |
*
* @param {Configuration_Addtier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_addtier1 = /** @type {((inputs?: Configuration_Addtier1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Addtier1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_addtier1(inputs)
	return en_configuration_addtier1(inputs)
});
export { configuration_addtier1 as "configuration.addTier" }