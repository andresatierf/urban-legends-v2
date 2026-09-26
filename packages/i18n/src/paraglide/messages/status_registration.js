/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Status_RegistrationInputs */

const en_status_registration = /** @type {(inputs: Status_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration`)
};

const pt_status_registration = /** @type {(inputs: Status_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições`)
};

/**
* | output |
* | --- |
* | "Registration" |
*
* @param {Status_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const status_registration = /** @type {((inputs?: Status_RegistrationInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Status_RegistrationInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_status_registration(inputs)
	return en_status_registration(inputs)
});
export { status_registration as "status.registration" }