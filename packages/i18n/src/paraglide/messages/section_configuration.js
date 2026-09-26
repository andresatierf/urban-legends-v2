/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_ConfigurationInputs */

const en_section_configuration = /** @type {(inputs: Section_ConfigurationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Configuration`)
};

const pt_section_configuration = /** @type {(inputs: Section_ConfigurationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Configuração`)
};

/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Section_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_configuration = /** @type {((inputs?: Section_ConfigurationInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_ConfigurationInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_configuration(inputs)
	return en_section_configuration(inputs)
});
export { section_configuration as "section.configuration" }