/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Configuration_Capcounts_All1Inputs */

const en_configuration_capcounts_all1 = /** @type {(inputs: Configuration_Capcounts_All1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All entries`)
};

const pt_configuration_capcounts_all1 = /** @type {(inputs: Configuration_Capcounts_All1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todos os registos`)
};

/**
* | output |
* | --- |
* | "All entries" |
*
* @param {Configuration_Capcounts_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_capcounts_all1 = /** @type {((inputs?: Configuration_Capcounts_All1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Capcounts_All1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_capcounts_all1(inputs)
	return en_configuration_capcounts_all1(inputs)
});
export { configuration_capcounts_all1 as "configuration.capCounts.all" }