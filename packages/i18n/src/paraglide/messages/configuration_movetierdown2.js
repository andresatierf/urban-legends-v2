/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ tier: NonNullable<unknown> }} Configuration_Movetierdown2Inputs */

const en_configuration_movetierdown2 = /** @type {(inputs: Configuration_Movetierdown2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Move ${i?.tier} down`)
};

const pt_configuration_movetierdown2 = /** @type {(inputs: Configuration_Movetierdown2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Descer ${i?.tier}`)
};

/**
* | output |
* | --- |
* | "Move {tier} down" |
*
* @param {Configuration_Movetierdown2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_movetierdown2 = /** @type {((inputs: Configuration_Movetierdown2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Movetierdown2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_movetierdown2(inputs)
	return en_configuration_movetierdown2(inputs)
});
export { configuration_movetierdown2 as "configuration.moveTierDown" }