/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_Exceedsteamsize2Inputs */

const en_configuration_issue_exceedsteamsize2 = /** @type {(inputs: Configuration_Issue_Exceedsteamsize2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This is more than the largest team allowed.`)
};

const pt_configuration_issue_exceedsteamsize2 = /** @type {(inputs: Configuration_Issue_Exceedsteamsize2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Isto é mais do que a maior equipa permitida.`)
};

/**
* | output |
* | --- |
* | "This is more than the largest team allowed." |
*
* @param {Configuration_Issue_Exceedsteamsize2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_exceedsteamsize2 = /** @type {((inputs?: Configuration_Issue_Exceedsteamsize2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_Exceedsteamsize2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_exceedsteamsize2(inputs)
	return en_configuration_issue_exceedsteamsize2(inputs)
});
export { configuration_issue_exceedsteamsize2 as "configuration.issue.exceedsTeamSize" }