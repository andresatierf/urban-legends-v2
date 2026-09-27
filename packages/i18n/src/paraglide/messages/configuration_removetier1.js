/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ tier: NonNullable<unknown> }} Configuration_Removetier1Inputs */

const en_configuration_removetier1 = /** @type {(inputs: Configuration_Removetier1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove ${i?.tier}`)
};

const pt_configuration_removetier1 = /** @type {(inputs: Configuration_Removetier1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover ${i?.tier}`)
};

/**
* | output |
* | --- |
* | "Remove {tier}" |
*
* @param {Configuration_Removetier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_removetier1 = /** @type {((inputs: Configuration_Removetier1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Removetier1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_removetier1(inputs)
	return en_configuration_removetier1(inputs)
});
export { configuration_removetier1 as "configuration.removeTier" }