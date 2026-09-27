/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Review_AutoInputs */

const en_configuration_review_auto = /** @type {(inputs: Configuration_Review_AutoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatic`)
};

const pt_configuration_review_auto = /** @type {(inputs: Configuration_Review_AutoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automática`)
};

/**
* | output |
* | --- |
* | "Automatic" |
*
* @param {Configuration_Review_AutoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_review_auto = /** @type {((inputs?: Configuration_Review_AutoInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Review_AutoInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_review_auto(inputs)
	return en_configuration_review_auto(inputs)
});
export { configuration_review_auto as "configuration.review.auto" }