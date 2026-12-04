/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invaliddescription1Inputs */

const en_error_invaliddescription1 = /** @type {(inputs: Error_Invaliddescription1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The description can be at most 280 characters.`)
};

const pt_error_invaliddescription1 = /** @type {(inputs: Error_Invaliddescription1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A descrição pode ter no máximo 280 caracteres.`)
};

/**
* | output |
* | --- |
* | "The description can be at most 280 characters." |
*
* @param {Error_Invaliddescription1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invaliddescription1 = /** @type {((inputs?: Error_Invaliddescription1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invaliddescription1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invaliddescription1(inputs)
	return en_error_invaliddescription1(inputs)
});
export { error_invaliddescription1 as "error.invalidDescription" }