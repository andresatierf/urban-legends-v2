/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capscope1Inputs */

const en_configuration_capscope1 = /** @type {(inputs: Configuration_Capscope1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Counted per`)
};

const pt_configuration_capscope1 = /** @type {(inputs: Configuration_Capscope1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Contado por`)
};

/**
* | output |
* | --- |
* | "Counted per" |
*
* @param {Configuration_Capscope1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capscope1 = /** @type {((inputs?: Configuration_Capscope1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capscope1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capscope1(inputs)
	return en_configuration_capscope1(inputs)
});
export { configuration_capscope1 as "configuration.capScope" }