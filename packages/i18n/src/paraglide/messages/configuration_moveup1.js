/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Moveup1Inputs */

const en_configuration_moveup1 = /** @type {(inputs: Configuration_Moveup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move up`)
};

const pt_configuration_moveup1 = /** @type {(inputs: Configuration_Moveup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Subir`)
};

/**
* | output |
* | --- |
* | "Move up" |
*
* @param {Configuration_Moveup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_moveup1 = /** @type {((inputs?: Configuration_Moveup1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Moveup1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_moveup1(inputs)
	return en_configuration_moveup1(inputs)
});
export { configuration_moveup1 as "configuration.moveUp" }