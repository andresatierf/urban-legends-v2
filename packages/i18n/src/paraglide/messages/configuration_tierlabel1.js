/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Tierlabel1Inputs */

const en_configuration_tierlabel1 = /** @type {(inputs: Configuration_Tierlabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Label`)
};

const pt_configuration_tierlabel1 = /** @type {(inputs: Configuration_Tierlabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nome`)
};

/**
* | output |
* | --- |
* | "Label" |
*
* @param {Configuration_Tierlabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_tierlabel1 = /** @type {((inputs?: Configuration_Tierlabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Tierlabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_tierlabel1(inputs)
	return en_configuration_tierlabel1(inputs)
});
export { configuration_tierlabel1 as "configuration.tierLabel" }