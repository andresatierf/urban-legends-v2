/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidmissionpoints2Inputs */

const en_error_invalidmissionpoints2 = /** @type {(inputs: Error_Invalidmissionpoints2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A mission awards a whole number of points from 1 to 1,000.`)
};

const pt_error_invalidmissionpoints2 = /** @type {(inputs: Error_Invalidmissionpoints2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uma missão atribui um número inteiro de pontos entre 1 e 1000.`)
};

/**
* | output |
* | --- |
* | "A mission awards a whole number of points from 1 to 1,000." |
*
* @param {Error_Invalidmissionpoints2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidmissionpoints2 = /** @type {((inputs?: Error_Invalidmissionpoints2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidmissionpoints2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidmissionpoints2(inputs)
	return en_error_invalidmissionpoints2(inputs)
});
export { error_invalidmissionpoints2 as "error.invalidMissionPoints" }