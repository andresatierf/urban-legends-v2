/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_BackInputs */

const en_configuration_back = /** @type {(inputs: Configuration_BackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Back to editor`)
};

const pt_configuration_back = /** @type {(inputs: Configuration_BackInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Voltar ao editor`)
};

/**
* | output |
* | --- |
* | "Back to editor" |
*
* @param {Configuration_BackInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_back = /** @type {((inputs?: Configuration_BackInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_BackInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_back(inputs)
	return en_configuration_back(inputs)
});
export { configuration_back as "configuration.back" }