/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Section_EvidenceInputs */

const en_configuration_section_evidence = /** @type {(inputs: Configuration_Section_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Evidence per participation`)
};

const pt_configuration_section_evidence = /** @type {(inputs: Configuration_Section_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provas por participação`)
};

/**
* | output |
* | --- |
* | "Evidence per participation" |
*
* @param {Configuration_Section_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_section_evidence = /** @type {((inputs?: Configuration_Section_EvidenceInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Section_EvidenceInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_section_evidence(inputs)
	return en_configuration_section_evidence(inputs)
});
export { configuration_section_evidence as "configuration.section.evidence" }