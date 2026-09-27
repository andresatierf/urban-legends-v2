/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reviewentries1Inputs */

const en_configuration_reviewentries1 = /** @type {(inputs: Configuration_Reviewentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries`)
};

const pt_configuration_reviewentries1 = /** @type {(inputs: Configuration_Reviewentries1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registos`)
};

/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Configuration_Reviewentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reviewentries1 = /** @type {((inputs?: Configuration_Reviewentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reviewentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reviewentries1(inputs)
	return en_configuration_reviewentries1(inputs)
});
export { configuration_reviewentries1 as "configuration.reviewEntries" }