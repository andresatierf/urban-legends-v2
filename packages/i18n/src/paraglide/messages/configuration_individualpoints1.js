/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Individualpoints1Inputs */

const en_configuration_individualpoints1 = /** @type {(inputs: Configuration_Individualpoints1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Individual points`)
};

const pt_configuration_individualpoints1 = /** @type {(inputs: Configuration_Individualpoints1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos individuais`)
};

/**
* | output |
* | --- |
* | "Individual points" |
*
* @param {Configuration_Individualpoints1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_individualpoints1 = /** @type {((inputs?: Configuration_Individualpoints1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Individualpoints1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_individualpoints1(inputs)
	return en_configuration_individualpoints1(inputs)
});
export { configuration_individualpoints1 as "configuration.individualPoints" }