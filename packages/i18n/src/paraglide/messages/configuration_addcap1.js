/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Addcap1Inputs */

const en_configuration_addcap1 = /** @type {(inputs: Configuration_Addcap1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add cap`)
};

const pt_configuration_addcap1 = /** @type {(inputs: Configuration_Addcap1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar limite`)
};

/**
* | output |
* | --- |
* | "Add cap" |
*
* @param {Configuration_Addcap1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_addcap1 = /** @type {((inputs?: Configuration_Addcap1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Addcap1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_addcap1(inputs)
	return en_configuration_addcap1(inputs)
});
export { configuration_addcap1 as "configuration.addCap" }