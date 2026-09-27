/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Newtierlabel2Inputs */

const en_configuration_newtierlabel2 = /** @type {(inputs: Configuration_Newtierlabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`New tier label`)
};

const pt_configuration_newtierlabel2 = /** @type {(inputs: Configuration_Newtierlabel2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nome do novo escalão`)
};

/**
* | output |
* | --- |
* | "New tier label" |
*
* @param {Configuration_Newtierlabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_newtierlabel2 = /** @type {((inputs?: Configuration_Newtierlabel2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Newtierlabel2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_newtierlabel2(inputs)
	return en_configuration_newtierlabel2(inputs)
});
export { configuration_newtierlabel2 as "configuration.newTierLabel" }