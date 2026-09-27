/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_Notinteger1Inputs */

const en_configuration_issue_notinteger1 = /** @type {(inputs: Configuration_Issue_Notinteger1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enter a whole number.`)
};

const pt_configuration_issue_notinteger1 = /** @type {(inputs: Configuration_Issue_Notinteger1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escreve um número inteiro.`)
};

/**
* | output |
* | --- |
* | "Enter a whole number." |
*
* @param {Configuration_Issue_Notinteger1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_notinteger1 = /** @type {((inputs?: Configuration_Issue_Notinteger1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_Notinteger1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_notinteger1(inputs)
	return en_configuration_issue_notinteger1(inputs)
});
export { configuration_issue_notinteger1 as "configuration.issue.notInteger" }