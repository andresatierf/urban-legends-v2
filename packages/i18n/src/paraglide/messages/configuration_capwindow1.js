/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capwindow1Inputs */

const en_configuration_capwindow1 = /** @type {(inputs: Configuration_Capwindow1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Window`)
};

const pt_configuration_capwindow1 = /** @type {(inputs: Configuration_Capwindow1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Período`)
};

/**
* | output |
* | --- |
* | "Window" |
*
* @param {Configuration_Capwindow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capwindow1 = /** @type {((inputs?: Configuration_Capwindow1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capwindow1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capwindow1(inputs)
	return en_configuration_capwindow1(inputs)
});
export { configuration_capwindow1 as "configuration.capWindow" }