/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Configuration_Removecap1Inputs */

const en_configuration_removecap1 = /** @type {(inputs: Configuration_Removecap1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove cap ${i?.n}`)
};

const pt_configuration_removecap1 = /** @type {(inputs: Configuration_Removecap1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover limite ${i?.n}`)
};

/**
* | output |
* | --- |
* | "Remove cap {n}" |
*
* @param {Configuration_Removecap1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_removecap1 = /** @type {((inputs: Configuration_Removecap1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Removecap1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_removecap1(inputs)
	return en_configuration_removecap1(inputs)
});
export { configuration_removecap1 as "configuration.removeCap" }