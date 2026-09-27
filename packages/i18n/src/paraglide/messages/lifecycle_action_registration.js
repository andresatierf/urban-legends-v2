/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Action_RegistrationInputs */

const en_lifecycle_action_registration = /** @type {(inputs: Lifecycle_Action_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open registration`)
};

const pt_lifecycle_action_registration = /** @type {(inputs: Lifecycle_Action_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir inscrições`)
};

/**
* | output |
* | --- |
* | "Open registration" |
*
* @param {Lifecycle_Action_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_action_registration = /** @type {((inputs?: Lifecycle_Action_RegistrationInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Action_RegistrationInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_action_registration(inputs)
	return en_lifecycle_action_registration(inputs)
});
export { lifecycle_action_registration as "lifecycle.action.registration" }