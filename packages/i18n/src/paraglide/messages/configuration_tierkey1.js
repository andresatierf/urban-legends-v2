/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ key: NonNullable<unknown> }} Configuration_Tierkey1Inputs */

const en_configuration_tierkey1 = /** @type {(inputs: Configuration_Tierkey1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Key: ${i?.key}`)
};

const pt_configuration_tierkey1 = /** @type {(inputs: Configuration_Tierkey1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Chave: ${i?.key}`)
};

/**
* | output |
* | --- |
* | "Key: {key}" |
*
* @param {Configuration_Tierkey1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_tierkey1 = /** @type {((inputs: Configuration_Tierkey1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Tierkey1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_tierkey1(inputs)
	return en_configuration_tierkey1(inputs)
});
export { configuration_tierkey1 as "configuration.tierKey" }