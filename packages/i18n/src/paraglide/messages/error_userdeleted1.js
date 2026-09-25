/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Userdeleted1Inputs */

const en_error_userdeleted1 = /** @type {(inputs: Error_Userdeleted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This account no longer exists.`)
};

const pt_error_userdeleted1 = /** @type {(inputs: Error_Userdeleted1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta conta já não existe.`)
};

/**
* | output |
* | --- |
* | "This account no longer exists." |
*
* @param {Error_Userdeleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_userdeleted1 = /** @type {((inputs?: Error_Userdeleted1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Userdeleted1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_userdeleted1(inputs)
	return en_error_userdeleted1(inputs)
});
export { error_userdeleted1 as "error.userDeleted" }