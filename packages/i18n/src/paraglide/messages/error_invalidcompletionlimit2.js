/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidcompletionlimit2Inputs */

const en_error_invalidcompletionlimit2 = /** @type {(inputs: Error_Invalidcompletionlimit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The completion limit must be a whole number of at least 1, or unlimited.`)
};

const pt_error_invalidcompletionlimit2 = /** @type {(inputs: Error_Invalidcompletionlimit2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O limite de conclusões tem de ser um número inteiro de pelo menos 1, ou ilimitado.`)
};

/**
* | output |
* | --- |
* | "The completion limit must be a whole number of at least 1, or unlimited." |
*
* @param {Error_Invalidcompletionlimit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidcompletionlimit2 = /** @type {((inputs?: Error_Invalidcompletionlimit2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidcompletionlimit2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidcompletionlimit2(inputs)
	return en_error_invalidcompletionlimit2(inputs)
});
export { error_invalidcompletionlimit2 as "error.invalidCompletionLimit" }