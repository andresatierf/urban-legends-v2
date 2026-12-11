/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_TimezoneInputs */

const en_configuration_reason_timezone = /** @type {(inputs: Configuration_Reason_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Every date and Cap window is read in this zone.`)
};

const pt_configuration_reason_timezone = /** @type {(inputs: Configuration_Reason_TimezoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as datas e janelas de limite são lidas neste fuso.`)
};

/**
* | output |
* | --- |
* | "Every date and Cap window is read in this zone." |
*
* @param {Configuration_Reason_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_timezone = /** @type {((inputs?: Configuration_Reason_TimezoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_TimezoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_timezone(inputs)
	return en_configuration_reason_timezone(inputs)
});
export { configuration_reason_timezone as "configuration.reason.timezone" }