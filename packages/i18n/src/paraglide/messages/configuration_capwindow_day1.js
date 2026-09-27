/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capwindow_Day1Inputs */

const en_configuration_capwindow_day1 = /** @type {(inputs: Configuration_Capwindow_Day1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Day`)
};

const pt_configuration_capwindow_day1 = /** @type {(inputs: Configuration_Capwindow_Day1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dia`)
};

/**
* | output |
* | --- |
* | "Day" |
*
* @param {Configuration_Capwindow_Day1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capwindow_day1 = /** @type {((inputs?: Configuration_Capwindow_Day1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capwindow_Day1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capwindow_day1(inputs)
	return en_configuration_capwindow_day1(inputs)
});
export { configuration_capwindow_day1 as "configuration.capWindow.day" }