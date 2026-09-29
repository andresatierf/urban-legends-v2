/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidreason1Inputs */

const en_error_invalidreason1 = /** @type {(inputs: Error_Invalidreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A reason needs 1 to 200 characters.`)
};

const pt_error_invalidreason1 = /** @type {(inputs: Error_Invalidreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O motivo tem de ter entre 1 e 200 caracteres.`)
};

/**
* | output |
* | --- |
* | "A reason needs 1 to 200 characters." |
*
* @param {Error_Invalidreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidreason1 = /** @type {((inputs?: Error_Invalidreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidreason1(inputs)
	return en_error_invalidreason1(inputs)
});
export { error_invalidreason1 as "error.invalidReason" }