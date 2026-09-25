/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Notfound1Inputs */

const en_error_notfound1 = /** @type {(inputs: Error_Notfound1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`We couldn't find that.`)
};

const pt_error_notfound1 = /** @type {(inputs: Error_Notfound1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não encontrámos isso.`)
};

/**
* | output |
* | --- |
* | "We couldn't find that." |
*
* @param {Error_Notfound1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_notfound1 = /** @type {((inputs?: Error_Notfound1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Notfound1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_notfound1(inputs)
	return en_error_notfound1(inputs)
});
export { error_notfound1 as "error.notFound" }