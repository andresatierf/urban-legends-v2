/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_TimezoneInputs */

const en_configuration_timezone = /** @type {(inputs: Configuration_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Time zone`)
};

const pt_configuration_timezone = /** @type {(inputs: Configuration_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fuso horário`)
};

/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Configuration_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_timezone = /** @type {((inputs?: Configuration_TimezoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_TimezoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_timezone(inputs)
	return en_configuration_timezone(inputs)
});
export { configuration_timezone as "configuration.timezone" }