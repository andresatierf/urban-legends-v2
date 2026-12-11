/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_EvidenceInputs */

const en_configuration_reason_evidence = /** @type {(inputs: Configuration_Reason_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`How many photos each person adds for their part.`)
};

const pt_configuration_reason_evidence = /** @type {(inputs: Configuration_Reason_EvidenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quantas fotos cada pessoa adiciona pela sua parte.`)
};

/**
* | output |
* | --- |
* | "How many photos each person adds for their part." |
*
* @param {Configuration_Reason_EvidenceInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_evidence = /** @type {((inputs?: Configuration_Reason_EvidenceInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_EvidenceInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_evidence(inputs)
	return en_configuration_reason_evidence(inputs)
});
export { configuration_reason_evidence as "configuration.reason.evidence" }