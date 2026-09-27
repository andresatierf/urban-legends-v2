/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_Minabovemax2Inputs */

const en_configuration_issue_minabovemax2 = /** @type {(inputs: Configuration_Issue_Minabovemax2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The minimum can't be above the maximum.`)
};

const pt_configuration_issue_minabovemax2 = /** @type {(inputs: Configuration_Issue_Minabovemax2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O mínimo não pode ser maior do que o máximo.`)
};

/**
* | output |
* | --- |
* | "The minimum can't be above the maximum." |
*
* @param {Configuration_Issue_Minabovemax2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_minabovemax2 = /** @type {((inputs?: Configuration_Issue_Minabovemax2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_Minabovemax2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_minabovemax2(inputs)
	return en_configuration_issue_minabovemax2(inputs)
});
export { configuration_issue_minabovemax2 as "configuration.issue.minAboveMax" }