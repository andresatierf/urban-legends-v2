/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidname1Inputs */

const en_error_invalidname1 = /** @type {(inputs: Error_Invalidname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A team name needs 1 to 40 characters.`)
};

const pt_error_invalidname1 = /** @type {(inputs: Error_Invalidname1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O nome da equipa tem de ter entre 1 e 40 caracteres.`)
};

/**
* | output |
* | --- |
* | "A team name needs 1 to 40 characters." |
*
* @param {Error_Invalidname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidname1 = /** @type {((inputs?: Error_Invalidname1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidname1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidname1(inputs)
	return en_error_invalidname1(inputs)
});
export { error_invalidname1 as "error.invalidName" }