/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_Outofrange2Inputs */

const en_configuration_issue_outofrange2 = /** @type {(inputs: Configuration_Issue_Outofrange2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This number is out of range.`)
};

const pt_configuration_issue_outofrange2 = /** @type {(inputs: Configuration_Issue_Outofrange2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Este número está fora do intervalo permitido.`)
};

/**
* | output |
* | --- |
* | "This number is out of range." |
*
* @param {Configuration_Issue_Outofrange2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_outofrange2 = /** @type {((inputs?: Configuration_Issue_Outofrange2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_Outofrange2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_outofrange2(inputs)
	return en_configuration_issue_outofrange2(inputs)
});
export { configuration_issue_outofrange2 as "configuration.issue.outOfRange" }