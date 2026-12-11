/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_ReviewInputs */

const en_configuration_reason_review = /** @type {(inputs: Configuration_Reason_ReviewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Whether a Reviewer checks each item before it scores.`)
};

const pt_configuration_reason_review = /** @type {(inputs: Configuration_Reason_ReviewInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Se um Revisor verifica cada item antes de pontuar.`)
};

/**
* | output |
* | --- |
* | "Whether a Reviewer checks each item before it scores." |
*
* @param {Configuration_Reason_ReviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_review = /** @type {((inputs?: Configuration_Reason_ReviewInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_ReviewInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_review(inputs)
	return en_configuration_reason_review(inputs)
});
export { configuration_reason_review as "configuration.reason.review" }