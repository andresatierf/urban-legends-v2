/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Grouppoints1Inputs */

const en_configuration_grouppoints1 = /** @type {(inputs: Configuration_Grouppoints1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Group points`)
};

const pt_configuration_grouppoints1 = /** @type {(inputs: Configuration_Grouppoints1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos de grupo`)
};

/**
* | output |
* | --- |
* | "Group points" |
*
* @param {Configuration_Grouppoints1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_grouppoints1 = /** @type {((inputs?: Configuration_Grouppoints1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Grouppoints1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_grouppoints1(inputs)
	return en_configuration_grouppoints1(inputs)
});
export { configuration_grouppoints1 as "configuration.groupPoints" }