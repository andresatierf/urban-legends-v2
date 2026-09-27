/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_ReviewInputs */

const en_configuration_section_review = /** @type {(inputs: Configuration_Section_ReviewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Review`)
};

const pt_configuration_section_review = /** @type {(inputs: Configuration_Section_ReviewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revisão`)
};

/**
* | output |
* | --- |
* | "Review" |
*
* @param {Configuration_Section_ReviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_review = /** @type {((inputs?: Configuration_Section_ReviewInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_ReviewInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_review(inputs)
	return en_configuration_section_review(inputs)
});
export { configuration_section_review as "configuration.section.review" }