/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Registrationclosed1Inputs */

const en_error_registrationclosed1 = /** @type {(inputs: Error_Registrationclosed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration is closed for this competition.`)
};

const pt_error_registrationclosed1 = /** @type {(inputs: Error_Registrationclosed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As inscrições desta competição estão fechadas.`)
};

/**
* | output |
* | --- |
* | "Registration is closed for this competition." |
*
* @param {Error_Registrationclosed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_registrationclosed1 = /** @type {((inputs?: Error_Registrationclosed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Registrationclosed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_registrationclosed1(inputs)
	return en_error_registrationclosed1(inputs)
});
export { error_registrationclosed1 as "error.registrationClosed" }