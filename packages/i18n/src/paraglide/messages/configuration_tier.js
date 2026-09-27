/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Configuration_TierInputs */

const en_configuration_tier = /** @type {(inputs: Configuration_TierInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Tier ${i?.n}`)
};

const pt_configuration_tier = /** @type {(inputs: Configuration_TierInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Escalão ${i?.n}`)
};

/**
* | output |
* | --- |
* | "Tier {n}" |
*
* @param {Configuration_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_tier = /** @type {((inputs: Configuration_TierInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_TierInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_tier(inputs)
	return en_configuration_tier(inputs)
});
export { configuration_tier as "configuration.tier" }