/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Status_RegistrationInputs */

const en_competition_status_registration = /** @type {(inputs: Competition_Status_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration`)
};

const pt_competition_status_registration = /** @type {(inputs: Competition_Status_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições`)
};

/**
* | output |
* | --- |
* | "Registration" |
*
* @param {Competition_Status_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_status_registration = /** @type {((inputs?: Competition_Status_RegistrationInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Status_RegistrationInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_status_registration(inputs)
	return en_competition_status_registration(inputs)
});
export { competition_status_registration as "competition.status.registration" }