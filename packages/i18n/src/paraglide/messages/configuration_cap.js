/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ n: NonNullable<unknown> }} Configuration_CapInputs */

const en_configuration_cap = /** @type {(inputs: Configuration_CapInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Cap ${i?.n}`)
};

const pt_configuration_cap = /** @type {(inputs: Configuration_CapInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Limite ${i?.n}`)
};

/**
* | output |
* | --- |
* | "Cap {n}" |
*
* @param {Configuration_CapInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const configuration_cap = /** @type {((inputs: Configuration_CapInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Configuration_CapInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_configuration_cap(inputs)
	return en_configuration_cap(inputs)
});
export { configuration_cap as "configuration.cap" }