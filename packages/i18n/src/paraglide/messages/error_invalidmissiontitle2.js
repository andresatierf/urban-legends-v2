/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidmissiontitle2Inputs */

const en_error_invalidmissiontitle2 = /** @type {(inputs: Error_Invalidmissiontitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A mission title needs 1 to 80 characters.`)
};

const pt_error_invalidmissiontitle2 = /** @type {(inputs: Error_Invalidmissiontitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O título de uma missão tem de ter entre 1 e 80 caracteres.`)
};

/**
* | output |
* | --- |
* | "A mission title needs 1 to 80 characters." |
*
* @param {Error_Invalidmissiontitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidmissiontitle2 = /** @type {((inputs?: Error_Invalidmissiontitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidmissiontitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidmissiontitle2(inputs)
	return en_error_invalidmissiontitle2(inputs)
});
export { error_invalidmissiontitle2 as "error.invalidMissionTitle" }