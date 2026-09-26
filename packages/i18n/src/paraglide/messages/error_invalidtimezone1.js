/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidtimezone1Inputs */

const en_error_invalidtimezone1 = /** @type {(inputs: Error_Invalidtimezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That isn't a valid time zone.`)
};

const pt_error_invalidtimezone1 = /** @type {(inputs: Error_Invalidtimezone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse fuso horário não é válido.`)
};

/**
* | output |
* | --- |
* | "That isn't a valid time zone." |
*
* @param {Error_Invalidtimezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidtimezone1 = /** @type {((inputs?: Error_Invalidtimezone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidtimezone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidtimezone1(inputs)
	return en_error_invalidtimezone1(inputs)
});
export { error_invalidtimezone1 as "error.invalidTimezone" }