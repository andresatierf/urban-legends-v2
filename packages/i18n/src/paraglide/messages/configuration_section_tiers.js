/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_TiersInputs */

const en_configuration_section_tiers = /** @type {(inputs: Configuration_Section_TiersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tiers`)
};

const pt_configuration_section_tiers = /** @type {(inputs: Configuration_Section_TiersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escalões`)
};

/**
* | output |
* | --- |
* | "Tiers" |
*
* @param {Configuration_Section_TiersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_tiers = /** @type {((inputs?: Configuration_Section_TiersInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_TiersInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_tiers(inputs)
	return en_configuration_section_tiers(inputs)
});
export { configuration_section_tiers as "configuration.section.tiers" }