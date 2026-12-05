/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Unknowntier1Inputs */

const en_error_unknowntier1 = /** @type {(inputs: Error_Unknowntier1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That tier doesn't exist in this competition.`)
};

const pt_error_unknowntier1 = /** @type {(inputs: Error_Unknowntier1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse escalão não existe nesta competição.`)
};

/**
* | output |
* | --- |
* | "That tier doesn't exist in this competition." |
*
* @param {Error_Unknowntier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_unknowntier1 = /** @type {((inputs?: Error_Unknowntier1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Unknowntier1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_unknowntier1(inputs)
	return en_error_unknowntier1(inputs)
});
export { error_unknowntier1 as "error.unknownTier" }