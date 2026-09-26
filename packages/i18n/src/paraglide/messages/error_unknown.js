/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_UnknownInputs */

const en_error_unknown = /** @type {(inputs: Error_UnknownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Something went wrong. Try again.`)
};

const pt_error_unknown = /** @type {(inputs: Error_UnknownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Algo correu mal. Tenta novamente.`)
};

/**
* | output |
* | --- |
* | "Something went wrong. Try again." |
*
* @param {Error_UnknownInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_unknown = /** @type {((inputs?: Error_UnknownInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_UnknownInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_unknown(inputs)
	return en_error_unknown(inputs)
});
export { error_unknown as "error.unknown" }