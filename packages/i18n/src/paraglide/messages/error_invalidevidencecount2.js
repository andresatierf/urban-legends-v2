/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidevidencecount2Inputs */

const en_error_invalidevidencecount2 = /** @type {(inputs: Error_Invalidevidencecount2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That isn't the number of images this competition asks for.`)
};

const pt_error_invalidevidencecount2 = /** @type {(inputs: Error_Invalidevidencecount2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse não é o número de imagens que esta competição pede.`)
};

/**
* | output |
* | --- |
* | "That isn't the number of images this competition asks for." |
*
* @param {Error_Invalidevidencecount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidevidencecount2 = /** @type {((inputs?: Error_Invalidevidencecount2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidevidencecount2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidevidencecount2(inputs)
	return en_error_invalidevidencecount2(inputs)
});
export { error_invalidevidencecount2 as "error.invalidEvidenceCount" }