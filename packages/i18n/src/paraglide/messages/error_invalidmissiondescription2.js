/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidmissiondescription2Inputs */

const en_error_invalidmissiondescription2 = /** @type {(inputs: Error_Invalidmissiondescription2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A mission criterion needs 1 to 2,000 characters.`)
};

const pt_error_invalidmissiondescription2 = /** @type {(inputs: Error_Invalidmissiondescription2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O critério de uma missão tem de ter entre 1 e 2000 caracteres.`)
};

/**
* | output |
* | --- |
* | "A mission criterion needs 1 to 2,000 characters." |
*
* @param {Error_Invalidmissiondescription2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidmissiondescription2 = /** @type {((inputs?: Error_Invalidmissiondescription2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidmissiondescription2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidmissiondescription2(inputs)
	return en_error_invalidmissiondescription2(inputs)
});
export { error_invalidmissiondescription2 as "error.invalidMissionDescription" }