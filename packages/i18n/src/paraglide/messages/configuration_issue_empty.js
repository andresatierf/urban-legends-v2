/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_EmptyInputs */

const en_configuration_issue_empty = /** @type {(inputs: Configuration_Issue_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This can't be empty.`)
};

const pt_configuration_issue_empty = /** @type {(inputs: Configuration_Issue_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Isto não pode ficar vazio.`)
};

/**
* | output |
* | --- |
* | "This can't be empty." |
*
* @param {Configuration_Issue_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_empty = /** @type {((inputs?: Configuration_Issue_EmptyInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_EmptyInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_empty(inputs)
	return en_configuration_issue_empty(inputs)
});
export { configuration_issue_empty as "configuration.issue.empty" }