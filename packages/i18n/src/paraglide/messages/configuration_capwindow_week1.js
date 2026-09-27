/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capwindow_Week1Inputs */

const en_configuration_capwindow_week1 = /** @type {(inputs: Configuration_Capwindow_Week1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Week`)
};

const pt_configuration_capwindow_week1 = /** @type {(inputs: Configuration_Capwindow_Week1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Semana`)
};

/**
* | output |
* | --- |
* | "Week" |
*
* @param {Configuration_Capwindow_Week1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capwindow_week1 = /** @type {((inputs?: Configuration_Capwindow_Week1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capwindow_Week1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capwindow_week1(inputs)
	return en_configuration_capwindow_week1(inputs)
});
export { configuration_capwindow_week1 as "configuration.capWindow.week" }