/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reviewmissionclaims2Inputs */

const en_configuration_reviewmissionclaims2 = /** @type {(inputs: Configuration_Reviewmissionclaims2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission claims`)
};

const pt_configuration_reviewmissionclaims2 = /** @type {(inputs: Configuration_Reviewmissionclaims2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reclamações de missões`)
};

/**
* | output |
* | --- |
* | "Mission claims" |
*
* @param {Configuration_Reviewmissionclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reviewmissionclaims2 = /** @type {((inputs?: Configuration_Reviewmissionclaims2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reviewmissionclaims2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reviewmissionclaims2(inputs)
	return en_configuration_reviewmissionclaims2(inputs)
});
export { configuration_reviewmissionclaims2 as "configuration.reviewMissionClaims" }