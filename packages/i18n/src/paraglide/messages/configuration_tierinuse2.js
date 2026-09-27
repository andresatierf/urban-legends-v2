/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ tiers: NonNullable<unknown> }} Configuration_Tierinuse2Inputs */

const en_configuration_tierinuse2 = /** @type {(inputs: Configuration_Tierinuse2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Entries still use ${i?.tiers}, so the removed tiers were put back.`)
};

const pt_configuration_tierinuse2 = /** @type {(inputs: Configuration_Tierinuse2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Há registos que ainda usam ${i?.tiers}, por isso os escalões removidos foram repostos.`)
};

/**
* | output |
* | --- |
* | "Entries still use {tiers}, so the removed tiers were put back." |
*
* @param {Configuration_Tierinuse2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_tierinuse2 = /** @type {((inputs: Configuration_Tierinuse2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_Tierinuse2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_tierinuse2(inputs)
	return en_configuration_tierinuse2(inputs)
});
export { configuration_tierinuse2 as "configuration.tierInUse" }