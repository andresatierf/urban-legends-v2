/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_TimezoneInputs */

const en_configuration_section_timezone = /** @type {(inputs: Configuration_Section_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Time zone`)
};

const pt_configuration_section_timezone = /** @type {(inputs: Configuration_Section_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fuso horário`)
};

/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Configuration_Section_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_timezone = /** @type {((inputs?: Configuration_Section_TimezoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_TimezoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_timezone(inputs)
	return en_configuration_section_timezone(inputs)
});
export { configuration_section_timezone as "configuration.section.timezone" }