/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Newtierlabelrequired3Inputs */

const en_configuration_newtierlabelrequired3 = /** @type {(inputs: Configuration_Newtierlabelrequired3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Give the tier a label.`)
};

const pt_configuration_newtierlabelrequired3 = /** @type {(inputs: Configuration_Newtierlabelrequired3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dá um nome ao escalão.`)
};

/**
* | output |
* | --- |
* | "Give the tier a label." |
*
* @param {Configuration_Newtierlabelrequired3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_newtierlabelrequired3 = /** @type {((inputs?: Configuration_Newtierlabelrequired3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Newtierlabelrequired3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_newtierlabelrequired3(inputs)
	return en_configuration_newtierlabelrequired3(inputs)
});
export { configuration_newtierlabelrequired3 as "configuration.newTierLabelRequired" }