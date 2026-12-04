/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ min: NonNullable<unknown>, max: NonNullable<unknown> }} Error_Invalidevidencecount_Range2Inputs */

const en_error_invalidevidencecount_range2 = /** @type {(inputs: Error_Invalidevidencecount_Range2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Add ${i?.min} to ${i?.max} images.`)
};

const pt_error_invalidevidencecount_range2 = /** @type {(inputs: Error_Invalidevidencecount_Range2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Adiciona entre ${i?.min} e ${i?.max} imagens.`)
};

/**
* | output |
* | --- |
* | "Add {min} to {max} images." |
*
* @param {Error_Invalidevidencecount_Range2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidevidencecount_range2 = /** @type {((inputs: Error_Invalidevidencecount_Range2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidevidencecount_Range2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidevidencecount_range2(inputs)
	return en_error_invalidevidencecount_range2(inputs)
});
export { error_invalidevidencecount_range2 as "error.invalidEvidenceCount.range" }