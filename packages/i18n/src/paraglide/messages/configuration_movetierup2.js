/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ tier: NonNullable<unknown> }} Configuration_Movetierup2Inputs */

const en_configuration_movetierup2 = /** @type {(inputs: Configuration_Movetierup2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Move ${i?.tier} up`)
};

const pt_configuration_movetierup2 = /** @type {(inputs: Configuration_Movetierup2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Subir ${i?.tier}`)
};

/**
* | output |
* | --- |
* | "Move {tier} up" |
*
* @param {Configuration_Movetierup2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_movetierup2 = /** @type {((inputs: Configuration_Movetierup2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Movetierup2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_movetierup2(inputs)
	return en_configuration_movetierup2(inputs)
});
export { configuration_movetierup2 as "configuration.moveTierUp" }