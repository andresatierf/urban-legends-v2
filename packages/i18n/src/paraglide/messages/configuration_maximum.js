/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_MaximumInputs */

const en_configuration_maximum = /** @type {(inputs: Configuration_MaximumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Maximum`)
};

const pt_configuration_maximum = /** @type {(inputs: Configuration_MaximumInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Máximo`)
};

/**
* | output |
* | --- |
* | "Maximum" |
*
* @param {Configuration_MaximumInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_maximum = /** @type {((inputs?: Configuration_MaximumInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_MaximumInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_maximum(inputs)
	return en_configuration_maximum(inputs)
});
export { configuration_maximum as "configuration.maximum" }