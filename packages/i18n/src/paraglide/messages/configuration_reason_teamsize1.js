/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_Teamsize1Inputs */

const en_configuration_reason_teamsize1 = /** @type {(inputs: Configuration_Reason_Teamsize1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The fewest and most people a Team can have.`)
};

const pt_configuration_reason_teamsize1 = /** @type {(inputs: Configuration_Reason_Teamsize1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O mínimo e o máximo de pessoas numa Equipa.`)
};

/**
* | output |
* | --- |
* | "The fewest and most people a Team can have." |
*
* @param {Configuration_Reason_Teamsize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_teamsize1 = /** @type {((inputs?: Configuration_Reason_Teamsize1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_Teamsize1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_teamsize1(inputs)
	return en_configuration_reason_teamsize1(inputs)
});
export { configuration_reason_teamsize1 as "configuration.reason.teamSize" }