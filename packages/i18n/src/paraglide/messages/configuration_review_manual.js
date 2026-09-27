/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Review_ManualInputs */

const en_configuration_review_manual = /** @type {(inputs: Configuration_Review_ManualInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Manual`)
};

const pt_configuration_review_manual = /** @type {(inputs: Configuration_Review_ManualInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Manual`)
};

/**
* | output |
* | --- |
* | "Manual" |
*
* @param {Configuration_Review_ManualInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_review_manual = /** @type {((inputs?: Configuration_Review_ManualInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Review_ManualInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_review_manual(inputs)
	return en_configuration_review_manual(inputs)
});
export { configuration_review_manual as "configuration.review.manual" }