/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Movedown1Inputs */

const en_configuration_movedown1 = /** @type {(inputs: Configuration_Movedown1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move down`)
};

const pt_configuration_movedown1 = /** @type {(inputs: Configuration_Movedown1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Descer`)
};

/**
* | output |
* | --- |
* | "Move down" |
*
* @param {Configuration_Movedown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_movedown1 = /** @type {((inputs?: Configuration_Movedown1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Movedown1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_movedown1(inputs)
	return en_configuration_movedown1(inputs)
});
export { configuration_movedown1 as "configuration.moveDown" }