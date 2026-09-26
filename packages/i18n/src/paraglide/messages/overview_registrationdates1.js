/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ from: NonNullable<unknown>, to: NonNullable<unknown> }} Overview_Registrationdates1Inputs */

const en_overview_registrationdates1 = /** @type {(inputs: Overview_Registrationdates1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Registration: ${i?.from} – ${i?.to}`)
};

const pt_overview_registrationdates1 = /** @type {(inputs: Overview_Registrationdates1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Inscrições: ${i?.from} – ${i?.to}`)
};

/**
* | output |
* | --- |
* | "Registration: {from} – {to}" |
*
* @param {Overview_Registrationdates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_registrationdates1 = /** @type {((inputs: Overview_Registrationdates1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Registrationdates1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_registrationdates1(inputs)
	return en_overview_registrationdates1(inputs)
});
export { overview_registrationdates1 as "overview.registrationDates" }