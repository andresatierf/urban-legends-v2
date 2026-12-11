/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_CapsInputs */

const en_configuration_reason_caps = /** @type {(inputs: Configuration_Reason_CapsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`How many Entries count in a day or a week.`)
};

const pt_configuration_reason_caps = /** @type {(inputs: Configuration_Reason_CapsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quantas Entradas contam num dia ou numa semana.`)
};

/**
* | output |
* | --- |
* | "How many Entries count in a day or a week." |
*
* @param {Configuration_Reason_CapsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_caps = /** @type {((inputs?: Configuration_Reason_CapsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_CapsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_caps(inputs)
	return en_configuration_reason_caps(inputs)
});
export { configuration_reason_caps as "configuration.reason.caps" }