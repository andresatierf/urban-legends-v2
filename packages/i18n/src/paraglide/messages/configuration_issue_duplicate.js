/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_DuplicateInputs */

const en_configuration_issue_duplicate = /** @type {(inputs: Configuration_Issue_DuplicateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Another tier already has this key.`)
};

const pt_configuration_issue_duplicate = /** @type {(inputs: Configuration_Issue_DuplicateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Outro escalão já tem esta chave.`)
};

/**
* | output |
* | --- |
* | "Another tier already has this key." |
*
* @param {Configuration_Issue_DuplicateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_duplicate = /** @type {((inputs?: Configuration_Issue_DuplicateInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_DuplicateInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_duplicate(inputs)
	return en_configuration_issue_duplicate(inputs)
});
export { configuration_issue_duplicate as "configuration.issue.duplicate" }