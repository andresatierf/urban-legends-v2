/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_MinimumInputs */

const en_configuration_minimum = /** @type {(inputs: Configuration_MinimumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Minimum`)
};

const pt_configuration_minimum = /** @type {(inputs: Configuration_MinimumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mínimo`)
};

/**
* | output |
* | --- |
* | "Minimum" |
*
* @param {Configuration_MinimumInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_minimum = /** @type {((inputs?: Configuration_MinimumInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_MinimumInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_minimum(inputs)
	return en_configuration_minimum(inputs)
});
export { configuration_minimum as "configuration.minimum" }