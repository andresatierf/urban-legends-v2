/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Issue_Unknowntimezone1Inputs */

const en_configuration_issue_unknowntimezone1 = /** @type {(inputs: Configuration_Issue_Unknowntimezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pick a time zone from the list.`)
};

const pt_configuration_issue_unknowntimezone1 = /** @type {(inputs: Configuration_Issue_Unknowntimezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolhe um fuso horário da lista.`)
};

/**
* | output |
* | --- |
* | "Pick a time zone from the list." |
*
* @param {Configuration_Issue_Unknowntimezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_issue_unknowntimezone1 = /** @type {((inputs?: Configuration_Issue_Unknowntimezone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Issue_Unknowntimezone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_issue_unknowntimezone1(inputs)
	return en_configuration_issue_unknowntimezone1(inputs)
});
export { configuration_issue_unknowntimezone1 as "configuration.issue.unknownTimezone" }