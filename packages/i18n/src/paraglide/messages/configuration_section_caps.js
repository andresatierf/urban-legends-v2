/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_CapsInputs */

const en_configuration_section_caps = /** @type {(inputs: Configuration_Section_CapsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Caps`)
};

const pt_configuration_section_caps = /** @type {(inputs: Configuration_Section_CapsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Limites`)
};

/**
* | output |
* | --- |
* | "Caps" |
*
* @param {Configuration_Section_CapsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_caps = /** @type {((inputs?: Configuration_Section_CapsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_CapsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_caps(inputs)
	return en_configuration_section_caps(inputs)
});
export { configuration_section_caps as "configuration.section.caps" }