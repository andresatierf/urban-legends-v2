/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ start: NonNullable<unknown>, end: NonNullable<unknown> }} Competition_Registrationperiod1Inputs */

const en_competition_registrationperiod1 = /** @type {(inputs: Competition_Registrationperiod1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Registration: ${i?.start} – ${i?.end}`)
};

const pt_competition_registrationperiod1 = /** @type {(inputs: Competition_Registrationperiod1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Inscrições: ${i?.start} – ${i?.end}`)
};

/**
* | output |
* | --- |
* | "Registration: {start} – {end}" |
*
* @param {Competition_Registrationperiod1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_registrationperiod1 = /** @type {((inputs: Competition_Registrationperiod1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Registrationperiod1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_registrationperiod1(inputs)
	return en_competition_registrationperiod1(inputs)
});
export { competition_registrationperiod1 as "competition.registrationPeriod" }