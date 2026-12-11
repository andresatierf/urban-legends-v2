/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Reason_TiersInputs */

const en_configuration_reason_tiers = /** @type {(inputs: Configuration_Reason_TiersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What an Entry can be, and what each pays.`)
};

const pt_configuration_reason_tiers = /** @type {(inputs: Configuration_Reason_TiersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O que uma Entrada pode ser e quanto vale cada uma.`)
};

/**
* | output |
* | --- |
* | "What an Entry can be, and what each pays." |
*
* @param {Configuration_Reason_TiersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_reason_tiers = /** @type {((inputs?: Configuration_Reason_TiersInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Reason_TiersInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_reason_tiers(inputs)
	return en_configuration_reason_tiers(inputs)
});
export { configuration_reason_tiers as "configuration.reason.tiers" }